import assert from 'node:assert/strict';
import { performArithmetic } from '../src/engine/arithmetic.js';
import { computeComplement } from '../src/engine/complements.js';
import {
  convertNumber,
  convertRationalToBase,
} from '../src/engine/converter.js';
import { generateConversionSteps } from '../src/engine/steps.js';
import { CUSTOM_BASE_LIST, validateInput } from '../src/engine/validator.js';

const EXPECTED_ROUTES = [
  ['25', 'decimal', 'binary', '11001'],
  ['255', 'decimal', 'octal', '377'],
  ['255', 'decimal', 'hexadecimal', 'FF'],
  ['11001', 'binary', 'decimal', '25'],
  ['11001', 'binary', 'octal', '31'],
  ['11111111', 'binary', 'hexadecimal', 'FF'],
  ['31', 'octal', 'binary', '11001'],
  ['31', 'octal', 'decimal', '25'],
  ['377', 'octal', 'hexadecimal', 'FF'],
  ['FF', 'hexadecimal', 'binary', '11111111'],
  ['FF', 'hexadecimal', 'decimal', '255'],
  ['FF', 'hexadecimal', 'octal', '377'],
];

let passed = 0;

function test(name, fn) {
  fn();
  passed += 1;
  console.log(`PASS: ${name}`);
}

for (const [input, from, to, expected] of EXPECTED_ROUTES) {
  test(`Route ${input} (${from}) -> ${expected} (${to})`, () => {
    const res = convertNumber(input, from, to);
    assert.equal(res.valid, true);
    assert.equal(res.result, expected);

    const steps = generateConversionSteps(res);
    assert.ok(steps.sections.length >= 1);
    const lastSection = steps.sections[steps.sections.length - 1];
    assert.equal(lastSection.result, expected);
  });
}

test('Zero handling across bases', () => {
  const bases = ['binary', 'octal', 'decimal', 'hexadecimal'];
  for (const from of bases) {
    for (const to of bases) {
      const res = convertNumber('0', from, to);
      assert.equal(res.valid, true);
      assert.equal(res.result, '0');
      const steps = generateConversionSteps(res);
      if (from !== to) {
        const lastSection = steps.sections[steps.sections.length - 1];
        assert.equal(lastSection.result, '0');
      }
    }
  }
});

test('Leading zeros and whitespace normalization', () => {
  const res1 = convertNumber('  00025  ', 'decimal', 'binary');
  assert.equal(res1.valid, true);
  assert.equal(res1.normalizedInput, '25');
  assert.equal(res1.result, '11001');

  const res2 = convertNumber('0000', 'binary', 'hexadecimal');
  assert.equal(res2.valid, true);
  assert.equal(res2.normalizedInput, '0');
  assert.equal(res2.result, '0');
});

test('Lowercase hexadecimal support', () => {
  const res = convertNumber('ff', 'hexadecimal', 'decimal');
  assert.equal(res.valid, true);
  assert.equal(res.normalizedInput, 'FF');
  assert.equal(res.result, '255');

  const res2 = convertNumber('deadbeef', 'hexadecimal', 'decimal');
  assert.equal(res2.valid, true);
  assert.equal(res2.result, '3735928559');
});

test('Invalid input rejection', () => {
  assert.equal(validateInput('', 'decimal').valid, false);
  assert.equal(validateInput('   ', 'binary').valid, false);
  assert.equal(validateInput('-10', 'decimal').valid, false);
  assert.equal(validateInput('.', 'decimal').valid, false);
  assert.equal(validateInput('10.5.2', 'decimal').valid, false);
  assert.equal(validateInput('102', 'binary').valid, false);
  assert.equal(validateInput('89', 'octal').valid, false);
  assert.equal(validateInput('12G', 'hexadecimal').valid, false);
});

const FRACTIONAL_ROUTES = [
  ['10.625', 'decimal', 'binary', '1010.101'],
  ['10.625', 'decimal', 'octal', '12.5'],
  ['10.625', 'decimal', 'hexadecimal', 'A.A'],
  ['1010.101', 'binary', 'decimal', '10.625'],
  ['1010.101', 'binary', 'octal', '12.5'],
  ['1010.101', 'binary', 'hexadecimal', 'A.A'],
  ['12.5', 'octal', 'binary', '1010.101'],
  ['12.5', 'octal', 'decimal', '10.625'],
  ['12.5', 'octal', 'hexadecimal', 'A.A'],
  ['A.A', 'hexadecimal', 'binary', '1010.101'],
  ['A.A', 'hexadecimal', 'decimal', '10.625'],
  ['A.A', 'hexadecimal', 'octal', '12.5'],
];

for (const [input, from, to, expected] of FRACTIONAL_ROUTES) {
  test(`Fractional route ${input} (${from}) -> ${expected} (${to})`, () => {
    const res = convertNumber(input, from, to);
    assert.equal(res.valid, true);
    assert.equal(res.result, expected);
    assert.equal(res.isTruncated, false);

    const steps = generateConversionSteps(res);
    assert.ok(steps.sections.length >= 1);
    if (from !== 'decimal') {
      const lastSection = steps.sections[steps.sections.length - 1];
      assert.equal(lastSection.result, expected);
    }
  });
}

test('Fractional edge cases: leading dot, trailing zeros, and non-terminating truncation', () => {
  const leadingDot = convertNumber('.5', 'decimal', 'binary');
  assert.equal(leadingDot.valid, true);
  assert.equal(leadingDot.normalizedInput, '0.5');
  assert.equal(leadingDot.result, '0.1');

  const trailingZeros = convertNumber('10.00', 'decimal', 'binary');
  assert.equal(trailingZeros.valid, true);
  assert.equal(trailingZeros.normalizedInput, '10');
  assert.equal(trailingZeros.result, '1010');

  const nonTerminating = convertNumber('0.1', 'decimal', 'binary');
  assert.equal(nonTerminating.valid, true);
  assert.equal(nonTerminating.isTruncated, true);
  assert.equal(nonTerminating.result, '0.0001100110011001');
});

test('Arbitrary-precision BigInt round-trip beyond Number.MAX_SAFE_INTEGER', () => {
  const hugeDecimal = '1234567890123456789012345678901234567890';
  const toHex = convertNumber(hugeDecimal, 'decimal', 'hexadecimal');
  assert.equal(toHex.valid, true);

  const toBin = convertNumber(toHex.result, 'hexadecimal', 'binary');
  assert.equal(toBin.valid, true);

  const toOct = convertNumber(toBin.result, 'binary', 'octal');
  assert.equal(toOct.valid, true);

  const backToDec = convertNumber(toOct.result, 'octal', 'decimal');
  assert.equal(backToDec.valid, true);
  assert.equal(backToDec.result, hugeDecimal);
});

test('Custom Base (2-10): all 81 directed and same-base routes with two-step explanations', () => {
  const sampleDecimal = '42';
  let routeCount = 0;

  for (const fromSys of CUSTOM_BASE_LIST) {
    const inFrom = convertNumber(sampleDecimal, 'decimal', fromSys.id);
    assert.equal(inFrom.valid, true);

    for (const toSys of CUSTOM_BASE_LIST) {
      const expectedInTo = convertNumber(sampleDecimal, 'decimal', toSys.id);
      assert.equal(expectedInTo.valid, true);

      const converted = convertNumber(inFrom.result, fromSys.id, toSys.id);
      assert.equal(converted.valid, true);
      assert.equal(converted.decimalString, sampleDecimal);
      assert.equal(converted.result, expectedInTo.result);

      const steps = generateConversionSteps(converted, { mode: 'custom' });
      assert.equal(
        steps.methodName,
        'Two-Step Base Conversion (Source → Decimal → Target)'
      );
      assert.equal(steps.sections.length, 2);
      assert.equal(steps.sections[0].result, sampleDecimal);
      assert.equal(steps.sections[1].result, expectedInTo.result);
      routeCount += 1;
    }
  }

  assert.equal(routeCount, 81);
});

test('Custom Base (2-10): fractional two-step conversion and validation', () => {
  const res = convertNumber('12.2', 'quaternary', 'senary');
  assert.equal(res.valid, true);
  assert.equal(res.decimalString, '6.5');
  assert.equal(res.result, '10.3');

  const steps = generateConversionSteps(res, { mode: 'custom' });
  assert.equal(steps.sections.length, 3);
  assert.equal(steps.sections[0].result, '6.5');
  assert.equal(steps.sections[1].result, '10');
  assert.equal(steps.sections[2].result, '0.3');

  assert.equal(validateInput('3', 'ternary').valid, false);
  assert.equal(validateInput('4', 'quaternary').valid, false);
  assert.equal(validateInput('5', 'quinary').valid, false);
  assert.equal(validateInput('6', 'senary').valid, false);
  assert.equal(validateInput('7', 'septenary').valid, false);
  assert.equal(validateInput('9', 'nonary').valid, false);
});

test('Base 32 and Base 36 stat conversions via BigInt rational engine', () => {
  assert.equal(convertRationalToBase(255n, 0n, 1n, 32).result, '7V');
  assert.equal(convertRationalToBase(255n, 0n, 1n, 36).result, '73');
  assert.equal(convertRationalToBase(10n, 1n, 2n, 32).result, 'A.G');
  assert.equal(convertRationalToBase(10n, 1n, 2n, 36).result, 'A.I');
});

test('Number System Arithmetic across Binary, Octal, Decimal, and Hexadecimal', () => {
  const binAdd = performArithmetic('1011', '1101', 'binary', 'add');
  assert.equal(binAdd.valid, true);
  assert.equal(binAdd.result, '11000');

  const octSub = performArithmetic('12', '25', 'octal', 'sub');
  assert.equal(octSub.valid, true);
  assert.equal(octSub.result, '-13');

  const hexMul = performArithmetic('A', 'F', 'hexadecimal', 'mul');
  assert.equal(hexMul.valid, true);
  assert.equal(hexMul.result, '96');

  const decDiv = performArithmetic('25', '4', 'decimal', 'div');
  assert.equal(decDiv.valid, true);
  assert.equal(decDiv.result, '6');
  assert.equal(decDiv.remainder, '1');

  const divZero = performArithmetic('1010', '0', 'binary', 'div');
  assert.equal(divZero.valid, false);
});

test("Number System Complements: 1's, 2's, 7's, 8's, 9's, and 10's", () => {
  const c1 = computeComplement('0101', 'ones');
  assert.equal(c1.valid, true);
  assert.equal(c1.result, '1010');

  const c2 = computeComplement('0101', 'twos');
  assert.equal(c2.valid, true);
  assert.equal(c2.result, '1011');

  const c2Zero = computeComplement('0000', 'twos');
  assert.equal(c2Zero.valid, true);
  assert.equal(c2Zero.result, '0000');
  assert.equal(c2Zero.overflowCarry, true);

  const c7 = computeComplement('254', 'sevens');
  assert.equal(c7.valid, true);
  assert.equal(c7.result, '523');

  const c8 = computeComplement('254', 'eights');
  assert.equal(c8.valid, true);
  assert.equal(c8.result, '524');

  const c9 = computeComplement('347', 'nines');
  assert.equal(c9.valid, true);
  assert.equal(c9.result, '652');

  const c10 = computeComplement('347', 'tens');
  assert.equal(c10.valid, true);
  assert.equal(c10.result, '653');

  assert.equal(computeComplement('102', 'ones').valid, false);
  assert.equal(computeComplement('89', 'sevens').valid, false);
});

console.log(`\nAll ${passed} tests passed.`);
