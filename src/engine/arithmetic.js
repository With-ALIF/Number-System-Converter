import { bigIntToString, stringToBigInt } from './converter.js';
import { NUMBER_SYSTEMS, validateInput } from './validator.js';

export const ARITHMETIC_OPERATIONS = [
  { id: 'add', symbol: '+', label: 'Addition' },
  { id: 'sub', symbol: '−', label: 'Subtraction' },
  { id: 'mul', symbol: '×', label: 'Multiplication' },
  { id: 'div', symbol: '÷', label: 'Division' },
];

function validateIntegerForArithmetic(rawInput, base, label) {
  const res = validateInput(rawInput, base);
  if (!res.valid) {
    return { valid: false, error: `${label}: ${res.error}` };
  }
  if (res.hasFraction) {
    return {
      valid: false,
      error: `${label}: Please enter a whole integer for arithmetic operations.`,
    };
  }
  return res;
}

export function performArithmetic(rawA, rawB, base, operation) {
  const system = NUMBER_SYSTEMS[base];
  if (!system) {
    return { valid: false, error: `Unsupported Number System: "${base}".` };
  }

  const valA = validateIntegerForArithmetic(rawA, base, 'First number');
  if (!valA.valid) return valA;

  const valB = validateIntegerForArithmetic(rawB, base, 'Second number');
  if (!valB.valid) return valB;

  const aStr = valA.normalized;
  const bStr = valB.normalized;
  const aBigInt = stringToBigInt(aStr, system.radix);
  const bBigInt = stringToBigInt(bStr, system.radix);

  if (operation === 'add') {
    const sum = aBigInt + bBigInt;
    const result = bigIntToString(sum, system.radix);
    return {
      valid: true,
      operation,
      operatorSymbol: '+',
      system,
      operandA: aStr,
      operandB: bStr,
      decimalA: aBigInt.toString(),
      decimalB: bBigInt.toString(),
      decimalResult: sum.toString(),
      result,
      remainder: null,
    };
  }

  if (operation === 'sub') {
    const diff = aBigInt - bBigInt;
    const isNegative = diff < 0n;
    const absResult = bigIntToString(isNegative ? -diff : diff, system.radix);
    const result = isNegative ? `-${absResult}` : absResult;
    return {
      valid: true,
      operation,
      operatorSymbol: '−',
      system,
      operandA: aStr,
      operandB: bStr,
      decimalA: aBigInt.toString(),
      decimalB: bBigInt.toString(),
      decimalResult: diff.toString(),
      result,
      remainder: null,
    };
  }

  if (operation === 'mul') {
    const product = aBigInt * bBigInt;
    const result = bigIntToString(product, system.radix);
    return {
      valid: true,
      operation,
      operatorSymbol: '×',
      system,
      operandA: aStr,
      operandB: bStr,
      decimalA: aBigInt.toString(),
      decimalB: bBigInt.toString(),
      decimalResult: product.toString(),
      result,
      remainder: null,
    };
  }

  if (operation === 'div') {
    if (bBigInt === 0n) {
      return {
        valid: false,
        error: 'Division by zero is not allowed. Enter a non-zero divisor.',
      };
    }

    const quotient = aBigInt / bBigInt;
    const remainderBigInt = aBigInt % bBigInt;
    const result = bigIntToString(quotient, system.radix);
    const remainder = bigIntToString(remainderBigInt, system.radix);

    return {
      valid: true,
      operation,
      operatorSymbol: '÷',
      system,
      operandA: aStr,
      operandB: bStr,
      decimalA: aBigInt.toString(),
      decimalB: bBigInt.toString(),
      decimalResult: quotient.toString(),
      decimalRemainder: remainderBigInt.toString(),
      result,
      remainder,
    };
  }

  return { valid: false, error: 'Invalid operation.' };
}
