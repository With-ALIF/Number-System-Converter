import { NUMBER_SYSTEMS, stripTrailingZeros, validateInput } from './validator.js';

const BASE_DIGITS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
export const MAX_FRACTION_DIGITS = 16;

export function charToBigInt(ch) {
  const code = ch.charCodeAt(0);
  if (code >= 48 && code <= 57) {
    return BigInt(code - 48);
  }
  if (code >= 65 && code <= 70) {
    return BigInt(code - 55);
  }
  if (code >= 97 && code <= 102) {
    return BigInt(code - 87);
  }
  throw new Error(`Invalid digit character: "${ch}"`);
}

export function bigIntToChar(val) {
  const index = Number(val);
  if (index < 0 || index >= BASE_DIGITS.length) {
    throw new Error(`Digit value out of range: ${val.toString()}`);
  }
  return BASE_DIGITS[index];
}

export function stringToBigInt(digitStr, radix) {
  const base = BigInt(radix);
  let accumulator = 0n;
  for (let i = 0; i < digitStr.length; i += 1) {
    const digitVal = charToBigInt(digitStr[i]);
    if (digitVal >= base) {
      throw new Error(`Digit "${digitStr[i]}" is invalid for base ${radix}.`);
    }
    accumulator = accumulator * base + digitVal;
  }
  return accumulator;
}

export function bigIntToString(valueBigInt, targetRadix) {
  if (valueBigInt < 0n) {
    throw new Error('Negative BigInt values are not supported.');
  }
  if (valueBigInt === 0n) {
    return '0';
  }
  const base = BigInt(targetRadix);
  let current = valueBigInt;
  const remainders = [];

  while (current > 0n) {
    const remainder = current % base;
    remainders.push(bigIntToChar(remainder));
    current = current / base;
  }

  return remainders.reverse().join('');
}

export function convertFractionFromRational(
  fracNum,
  fracDen,
  targetRadix,
  maxDigits = MAX_FRACTION_DIGITS
) {
  if (fracNum === 0n) {
    return { fractionStr: '', isTruncated: false };
  }

  const base = BigInt(targetRadix);
  let currentNum = fracNum;
  const digits = [];

  for (let i = 0; i < maxDigits && currentNum > 0n; i += 1) {
    currentNum *= base;
    const digit = currentNum / fracDen;
    currentNum %= fracDen;
    digits.push(bigIntToChar(digit));
  }

  const isTruncated = currentNum > 0n;
  const fractionStr = stripTrailingZeros(digits.join(''));
  return { fractionStr, isTruncated };
}

export function convertRationalToBase(
  intBigInt,
  fracNum,
  fracDen,
  targetRadix,
  maxDigits = MAX_FRACTION_DIGITS
) {
  const integerResult = bigIntToString(intBigInt, targetRadix);
  const { fractionStr, isTruncated } = convertFractionFromRational(
    fracNum,
    fracDen,
    targetRadix,
    maxDigits
  );
  const result =
    fractionStr.length > 0 ? `${integerResult}.${fractionStr}` : integerResult;

  return {
    result,
    integerResult,
    fractionResult: fractionStr,
    isTruncated,
  };
}

export function convertNumber(rawInput, sourceBase, targetBase) {
  const targetSystem = NUMBER_SYSTEMS[targetBase];
  if (!targetSystem) {
    return {
      valid: false,
      error: `Unsupported target number system: "${targetBase}".`,
    };
  }

  const validation = validateInput(rawInput, sourceBase);
  if (!validation.valid) {
    return validation;
  }

  const {
    cleaned,
    normalized,
    integerPart,
    fractionPart,
    hasFraction,
    system: sourceSystem,
  } = validation;

  const intBigInt = stringToBigInt(integerPart, sourceSystem.radix);
  const fracNum = hasFraction
    ? stringToBigInt(fractionPart, sourceSystem.radix)
    : 0n;
  const fracDen = hasFraction
    ? BigInt(sourceSystem.radix) ** BigInt(fractionPart.length)
    : 1n;

  const targetConverted = convertRationalToBase(
    intBigInt,
    fracNum,
    fracDen,
    targetSystem.radix,
    MAX_FRACTION_DIGITS
  );

  const decimalConverted =
    targetBase === 'decimal'
      ? targetConverted
      : convertRationalToBase(intBigInt, fracNum, fracDen, 10, 32);

  return {
    valid: true,
    rawInput: cleaned,
    normalizedInput: normalized,
    integerPart,
    fractionPart,
    hasFraction,
    sourceBase,
    targetBase,
    sourceSystem,
    targetSystem,
    intBigInt,
    fracNum,
    fracDen,
    decimalBigInt: intBigInt,
    decimalString: decimalConverted.result,
    result: targetConverted.result,
    isTruncated: targetConverted.isTruncated,
  };
}
