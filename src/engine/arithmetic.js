import {
  MAX_FRACTION_DIGITS,
  convertRationalToBase,
  stringToBigInt,
} from './converter.js';
import { NUMBER_SYSTEMS, validateInput } from './validator.js';

export const ARITHMETIC_OPERATIONS = [
  { id: 'add', symbol: '+', label: 'Addition' },
  { id: 'sub', symbol: '−', label: 'Subtraction' },
  { id: 'mul', symbol: '×', label: 'Multiplication' },
  { id: 'div', symbol: '÷', label: 'Division' },
];

function validateOperand(rawInput, base, label) {
  const trimmed = typeof rawInput === 'string' ? rawInput.trim() : '';
  const isNegative = trimmed.startsWith('-');
  const unsignedRaw = isNegative ? trimmed.slice(1).trim() : trimmed;

  if (isNegative && unsignedRaw.length === 0) {
    return {
      valid: false,
      error: `${label}: Please enter digits after the "-" sign.`,
    };
  }

  const res = validateInput(unsignedRaw, base);
  if (!res.valid) {
    return { valid: false, error: `${label}: ${res.error}` };
  }

  const isZero = res.integerPart === '0' && !res.hasFraction;
  const effectiveNegative = isNegative && !isZero;

  return {
    ...res,
    isNegative: effectiveNegative,
    normalized: effectiveNegative ? `-${res.normalized}` : res.normalized,
  };
}

function toRational(validation, radix) {
  const base = BigInt(radix);
  const fracLen = validation.fractionPart.length;
  const den = fracLen > 0 ? base ** BigInt(fracLen) : 1n;
  const combined = validation.integerPart + validation.fractionPart;
  const magNum = stringToBigInt(combined, radix);
  return { num: validation.isNegative ? -magNum : magNum, den };
}

function formatSignedRational(num, den, radix, maxDigits) {
  if (num === 0n) {
    return { result: '0', isTruncated: false };
  }
  const isNegative = num < 0n;
  const absNum = isNegative ? -num : num;
  const intPart = absNum / den;
  const fracPart = absNum % den;
  const converted = convertRationalToBase(intPart, fracPart, den, radix, maxDigits);
  return {
    result: isNegative ? `-${converted.result}` : converted.result,
    isTruncated: converted.isTruncated,
  };
}

export function performArithmetic(rawA, rawB, baseOrConfig, operation) {
  const baseA =
    typeof baseOrConfig === 'string' ? baseOrConfig : baseOrConfig?.baseA;
  const baseB =
    typeof baseOrConfig === 'string' ? baseOrConfig : baseOrConfig?.baseB;
  const targetBase =
    typeof baseOrConfig === 'string'
      ? baseOrConfig
      : baseOrConfig?.targetBase || baseA;

  const systemA = NUMBER_SYSTEMS[baseA];
  const systemB = NUMBER_SYSTEMS[baseB];
  const targetSystem = NUMBER_SYSTEMS[targetBase];

  if (!systemA || !systemB || !targetSystem) {
    return { valid: false, error: 'Unsupported Number System selected.' };
  }

  const valA = validateOperand(rawA, baseA, 'First number');
  if (!valA.valid) return valA;

  const valB = validateOperand(rawB, baseB, 'Second number');
  if (!valB.valid) return valB;

  const aStr = valA.normalized;
  const bStr = valB.normalized;
  const ratA = toRational(valA, systemA.radix);
  const ratB = toRational(valB, systemB.radix);

  const decimalA = formatSignedRational(ratA.num, ratA.den, 10, 32).result;
  const decimalB = formatSignedRational(ratB.num, ratB.den, 10, 32).result;

  if (operation === 'add') {
    const resNum = ratA.num * ratB.den + ratB.num * ratA.den;
    const resDen = ratA.den * ratB.den;
    const formatted = formatSignedRational(
      resNum,
      resDen,
      targetSystem.radix,
      MAX_FRACTION_DIGITS
    );
    const decimalResult = formatSignedRational(resNum, resDen, 10, 32).result;
    return {
      valid: true,
      operation,
      operatorSymbol: '+',
      system: targetSystem,
      systemA,
      systemB,
      operandA: aStr,
      operandB: bStr,
      decimalA,
      decimalB,
      decimalResult,
      result: formatted.result,
      remainder: null,
      isTruncated: formatted.isTruncated,
    };
  }

  if (operation === 'sub') {
    const resNum = ratA.num * ratB.den - ratB.num * ratA.den;
    const resDen = ratA.den * ratB.den;
    const formatted = formatSignedRational(
      resNum,
      resDen,
      targetSystem.radix,
      MAX_FRACTION_DIGITS
    );
    const decimalResult = formatSignedRational(resNum, resDen, 10, 32).result;
    return {
      valid: true,
      operation,
      operatorSymbol: '−',
      system: targetSystem,
      systemA,
      systemB,
      operandA: aStr,
      operandB: bStr,
      decimalA,
      decimalB,
      decimalResult,
      result: formatted.result,
      remainder: null,
      isTruncated: formatted.isTruncated,
    };
  }

  if (operation === 'mul') {
    const resNum = ratA.num * ratB.num;
    const resDen = ratA.den * ratB.den;
    const formatted = formatSignedRational(
      resNum,
      resDen,
      targetSystem.radix,
      MAX_FRACTION_DIGITS
    );
    const decimalResult = formatSignedRational(resNum, resDen, 10, 32).result;
    return {
      valid: true,
      operation,
      operatorSymbol: '×',
      system: targetSystem,
      systemA,
      systemB,
      operandA: aStr,
      operandB: bStr,
      decimalA,
      decimalB,
      decimalResult,
      result: formatted.result,
      remainder: null,
      isTruncated: formatted.isTruncated,
    };
  }

  if (operation === 'div') {
    if (ratB.num === 0n) {
      return {
        valid: false,
        error: 'Division by zero is not allowed. Enter a non-zero divisor.',
      };
    }

    if (!valA.hasFraction && !valB.hasFraction) {
      const quotient = ratA.num / ratB.num;
      const remainderBigInt = ratA.num % ratB.num;
      const result = formatSignedRational(
        quotient,
        1n,
        targetSystem.radix,
        0
      ).result;
      const remainder = formatSignedRational(
        remainderBigInt,
        1n,
        targetSystem.radix,
        0
      ).result;

      return {
        valid: true,
        operation,
        operatorSymbol: '÷',
        system: targetSystem,
        systemA,
        systemB,
        operandA: aStr,
        operandB: bStr,
        decimalA,
        decimalB,
        decimalResult: quotient.toString(),
        decimalRemainder: remainderBigInt.toString(),
        result,
        remainder,
        isTruncated: false,
      };
    }

    const rawNum = ratA.num * ratB.den;
    const rawDen = ratA.den * ratB.num;
    const resNum = rawDen < 0n ? -rawNum : rawNum;
    const resDen = rawDen < 0n ? -rawDen : rawDen;
    const formatted = formatSignedRational(
      resNum,
      resDen,
      targetSystem.radix,
      MAX_FRACTION_DIGITS
    );
    const decimalResult = formatSignedRational(resNum, resDen, 10, 32).result;

    return {
      valid: true,
      operation,
      operatorSymbol: '÷',
      system: targetSystem,
      systemA,
      systemB,
      operandA: aStr,
      operandB: bStr,
      decimalA,
      decimalB,
      decimalResult,
      result: formatted.result,
      remainder: null,
      isTruncated: formatted.isTruncated,
    };
  }

  return { valid: false, error: 'Invalid operation.' };
}
