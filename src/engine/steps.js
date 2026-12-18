import {
  NUMBER_SYSTEMS,
  stripLeadingZeros,
  stripTrailingZeros,
} from './validator.js';
import {
  MAX_FRACTION_DIGITS,
  bigIntToChar,
  charToBigInt,
  convertFractionFromRational,
  convertRationalToBase,
  stringToBigInt,
} from './converter.js';

const OCTAL_TO_BIN_MAP = {
  '0': '000',
  '1': '001',
  '2': '010',
  '3': '011',
  '4': '100',
  '5': '101',
  '6': '110',
  '7': '111',
};

const BIN_TO_OCTAL_MAP = {
  '000': '0',
  '001': '1',
  '010': '2',
  '011': '3',
  '100': '4',
  '101': '5',
  '110': '6',
  '111': '7',
};

const HEX_TO_BIN_MAP = {
  '0': '0000',
  '1': '0001',
  '2': '0010',
  '3': '0011',
  '4': '0100',
  '5': '0101',
  '6': '0110',
  '7': '0111',
  '8': '1000',
  '9': '1001',
  'A': '1010',
  'B': '1011',
  'C': '1100',
  'D': '1101',
  'E': '1110',
  'F': '1111',
};

const BIN_TO_HEX_MAP = {
  '0000': '0',
  '0001': '1',
  '0010': '2',
  '0011': '3',
  '0100': '4',
  '0101': '5',
  '0110': '6',
  '0111': '7',
  '1000': '8',
  '1001': '9',
  '1010': 'A',
  '1011': 'B',
  '1100': 'C',
  '1101': 'D',
  '1110': 'E',
  '1111': 'F',
};

function groupBinaryIntegerBits(binaryStr, groupSize) {
  const remainder = binaryStr.length % groupSize;
  const padCount = remainder === 0 ? 0 : groupSize - remainder;
  const padded = '0'.repeat(padCount) + binaryStr;
  const groups = [];
  for (let i = 0; i < padded.length; i += groupSize) {
    groups.push(padded.slice(i, i + groupSize));
  }
  return { padded, padCount, groups };
}

function groupBinaryFractionBits(binaryFracStr, groupSize) {
  if (!binaryFracStr) {
    return { padded: '', padCount: 0, groups: [] };
  }
  const remainder = binaryFracStr.length % groupSize;
  const padCount = remainder === 0 ? 0 : groupSize - remainder;
  const padded = binaryFracStr + '0'.repeat(padCount);
  const groups = [];
  for (let i = 0; i < padded.length; i += groupSize) {
    groups.push(padded.slice(i, i + groupSize));
  }
  return { padded, padCount, groups };
}

function formatDecimalFraction(num, scaleDigits) {
  if (num === 0n) return '0';
  const padded = num.toString().padStart(scaleDigits, '0');
  const trimmed = stripTrailingZeros(padded);
  return trimmed.length > 0 ? `0.${trimmed}` : '0';
}

function buildRepeatedDivisionSection(decimalIntStr, targetBase) {
  const targetSystem = NUMBER_SYSTEMS[targetBase];
  const divisor = BigInt(targetSystem.radix);
  let current = stringToBigInt(decimalIntStr, 10);
  const rows = [];

  if (current === 0n) {
    rows.push({
      dividend: '0',
      divisor: targetSystem.radix,
      quotient: '0',
      remainder: '0',
      digit: '0',
    });
  } else {
    while (current > 0n) {
      const quotient = current / divisor;
      const remainder = current % divisor;
      const digit = bigIntToChar(remainder);
      rows.push({
        dividend: current.toString(),
        divisor: targetSystem.radix,
        quotient: quotient.toString(),
        remainder: remainder.toString(),
        digit,
      });
      current = quotient;
    }
  }

  const result = rows.map((r) => r.digit).reverse().join('');

  return {
    type: 'repeated-division',
    title: `Integer Part: Repeated Division by ${targetSystem.radix}`,
    description: `Divide the integer part repeatedly by ${targetSystem.radix} and record each remainder. Read the remainders from bottom (MSB) to top (LSB).`,
    radix: targetSystem.radix,
    targetName: targetSystem.name,
    rows,
    result,
  };
}

function buildRepeatedMultiplicationSection(decimalFracStr, targetBase) {
  const targetSystem = NUMBER_SYSTEMS[targetBase];
  const multiplier = BigInt(targetSystem.radix);
  const scaleDigits = decimalFracStr.length;
  const fracDen = 10n ** BigInt(scaleDigits);
  let currentNum = stringToBigInt(decimalFracStr, 10);
  const rows = [];
  const digits = [];

  for (let i = 0; i < MAX_FRACTION_DIGITS && currentNum > 0n; i += 1) {
    const before = formatDecimalFraction(currentNum, scaleDigits);
    const multiplied = currentNum * multiplier;
    const intPart = multiplied / fracDen;
    const nextNum = multiplied % fracDen;
    const digit = bigIntToChar(intPart);
    const afterFrac = formatDecimalFraction(nextNum, scaleDigits);
    const afterFracDigits = afterFrac === '0' ? '' : afterFrac.slice(2);
    const productStr =
      afterFracDigits.length > 0
        ? `${intPart.toString()}.${afterFracDigits}`
        : intPart.toString();

    rows.push({
      fractionBefore: before,
      multiplier: targetSystem.radix,
      product: productStr,
      integerPart: intPart.toString(),
      digit,
      fractionAfter: afterFrac,
    });

    digits.push(digit);
    currentNum = nextNum;
  }

  const isTruncated = currentNum > 0n;
  const trimmedFrac = stripTrailingZeros(digits.join(''));
  const result = trimmedFrac.length > 0 ? `0.${trimmedFrac}` : '0';

  return {
    type: 'repeated-multiplication',
    title: `Fractional Part: Repeated Multiplication by ${targetSystem.radix}`,
    description: `Multiply the fractional part repeatedly by ${targetSystem.radix}. Record each integer carry as the next digit (top-to-bottom) and continue with the remaining fraction until it reaches 0${isTruncated ? ` or ${MAX_FRACTION_DIGITS} digits` : ''}.`,
    radix: targetSystem.radix,
    rows,
    isTruncated,
    result,
  };
}

function buildPositionalWeightsSection(intStr, fracStr, sourceBase) {
  const sourceSystem = NUMBER_SYSTEMS[sourceBase];
  const base = BigInt(sourceSystem.radix);
  const terms = [];

  for (let i = 0; i < intStr.length; i += 1) {
    const ch = intStr[i];
    const power = intStr.length - 1 - i;
    const digitVal = charToBigInt(ch);
    const weight = base ** BigInt(power);
    const product = digitVal * weight;

    terms.push({
      digit: ch,
      digitValue: digitVal.toString(),
      power,
      base: sourceSystem.radix,
      weight: weight.toString(),
      product: product.toString(),
    });
  }

  for (let j = 0; j < fracStr.length; j += 1) {
    const ch = fracStr[j];
    const absPower = j + 1;
    const digitVal = charToBigInt(ch);
    const den = base ** BigInt(absPower);
    const product =
      digitVal === 0n
        ? '0'
        : convertRationalToBase(0n, digitVal, den, 10, 32).result;

    terms.push({
      digit: ch,
      digitValue: digitVal.toString(),
      power: -absPower,
      base: sourceSystem.radix,
      weight: `1/${den.toString()}`,
      product,
    });
  }

  const intBigInt = stringToBigInt(intStr, sourceSystem.radix);
  const fracNum = fracStr ? stringToBigInt(fracStr, sourceSystem.radix) : 0n;
  const fracDen = fracStr ? base ** BigInt(fracStr.length) : 1n;
  const total = convertRationalToBase(intBigInt, fracNum, fracDen, 10, 32).result;

  return {
    type: 'positional-weights',
    title: `Positional Weight Expansion (Base ${sourceSystem.radix} → Base 10)`,
    description: fracStr
      ? `Multiply each integer digit by ${sourceSystem.radix} raised to a non-negative power and each fractional digit by ${sourceSystem.radix} raised to a negative power, then sum all terms.`
      : `Multiply each digit by ${sourceSystem.radix} raised to its position index (counting from 0 on the right), then sum all terms.`,
    sourceName: sourceSystem.name,
    radix: sourceSystem.radix,
    terms,
    result: total,
  };
}

function buildBinaryGroupingSection(binaryIntStr, binaryFracStr, targetBase) {
  const isOctal = targetBase === 'octal';
  const groupSize = isOctal ? 3 : 4;
  const map = isOctal ? BIN_TO_OCTAL_MAP : BIN_TO_HEX_MAP;
  const targetSystem = NUMBER_SYSTEMS[targetBase];

  const intGrouped = groupBinaryIntegerBits(binaryIntStr, groupSize);
  const intMapped = intGrouped.groups.map((bits) => ({
    bits,
    digit: map[bits],
    decValue: stringToBigInt(bits, 2).toString(),
  }));

  const fracGrouped = groupBinaryFractionBits(binaryFracStr, groupSize);
  const fracMapped = fracGrouped.groups.map((bits) => ({
    bits,
    digit: map[bits],
    decValue: stringToBigInt(bits, 2).toString(),
  }));

  const intResult = stripLeadingZeros(intMapped.map((g) => g.digit).join(''));
  const fracResult = stripTrailingZeros(fracMapped.map((g) => g.digit).join(''));
  const result = fracResult.length > 0 ? `${intResult}.${fracResult}` : intResult;

  return {
    type: 'binary-grouping',
    title: `${groupSize}-Bit Grouping (Binary → ${targetSystem.name})`,
    description: binaryFracStr
      ? `Group integer bits into ${groupSize}-bit chunks right-to-left (pad left with 0s) and fractional bits left-to-right (pad right with 0s), then map each chunk to ${targetSystem.name}.`
      : `Group binary digits into ${groupSize}-bit chunks from right to left (padding left with 0s if needed), then convert each group to ${targetSystem.name}.`,
    groupSize,
    groups: intMapped,
    fractionGroups: fracMapped,
    result,
  };
}

function buildToBinaryMappingSection(intStr, fracStr, sourceBase) {
  const isOctal = sourceBase === 'octal';
  const groupSize = isOctal ? 3 : 4;
  const map = isOctal ? OCTAL_TO_BIN_MAP : HEX_TO_BIN_MAP;
  const sourceSystem = NUMBER_SYSTEMS[sourceBase];

  const intMappings = intStr.split('').map((digit) => ({
    digit,
    bits: map[digit],
  }));

  const fracMappings = fracStr
    ? fracStr.split('').map((digit) => ({
        digit,
        bits: map[digit],
      }))
    : [];

  const intResult = stripLeadingZeros(intMappings.map((m) => m.bits).join(''));
  const fracResult = stripTrailingZeros(fracMappings.map((m) => m.bits).join(''));
  const result = fracResult.length > 0 ? `${intResult}.${fracResult}` : intResult;

  return {
    type: 'to-binary-mapping',
    title: `${groupSize}-Bit Digit Mapping (${sourceSystem.name} → Binary)`,
    description: fracStr
      ? `Replace each ${sourceSystem.name} digit (on both sides of the radix point) with its ${groupSize}-bit binary equivalent, trimming leading zeros on the left and trailing zeros on the right.`
      : `Replace each ${sourceSystem.name} digit with its exact ${groupSize}-bit binary equivalent, then remove unnecessary leading zeros.`,
    groupSize,
    sourceName: sourceSystem.name,
    mappings: intMappings,
    fractionMappings: fracMappings,
    integerResult: intResult,
    fractionResult: fracResult,
    result,
  };
}

const STANDARD_BASES = new Set(['binary', 'octal', 'decimal', 'hexadecimal']);

export function generateConversionSteps(conversion, options = {}) {
  const {
    normalizedInput,
    integerPart,
    fractionPart,
    hasFraction,
    sourceBase,
    targetBase,
    decimalString,
    result,
  } = conversion;
  const sourceSystem = NUMBER_SYSTEMS[sourceBase];
  const targetSystem = NUMBER_SYSTEMS[targetBase];

  if (sourceBase === targetBase) {
    return {
      methodName: 'Identity (Same Base)',
      summary: `${normalizedInput}${sourceSystem.radixSubscript} = ${result}${targetSystem.radixSubscript}`,
      sections: [],
    };
  }

  const useTwoStepCustom =
    (options.mode === 'custom' ||
      !STANDARD_BASES.has(sourceBase) ||
      !STANDARD_BASES.has(targetBase)) &&
    sourceBase !== 'decimal' &&
    targetBase !== 'decimal';

  if (useTwoStepCustom) {
    const decParts = decimalString.split('.');
    const decIntPart = decParts[0];
    const decFracPart = decParts.length === 2 ? decParts[1] : '';

    const step1 = buildPositionalWeightsSection(
      integerPart,
      fractionPart,
      sourceBase
    );
    const step2Int = buildRepeatedDivisionSection(decIntPart, targetBase);

    const sections = [
      {
        ...step1,
        title: `Step 1 (${sourceSystem.name} → Decimal): ${step1.title}`,
      },
      {
        ...step2Int,
        title: `Step 2 (Decimal → ${targetSystem.name}): ${step2Int.title}`,
      },
    ];

    if (decFracPart.length > 0) {
      const step2Frac = buildRepeatedMultiplicationSection(
        decFracPart,
        targetBase
      );
      sections.push({
        ...step2Frac,
        title: `Step 2 (Decimal → ${targetSystem.name}): ${step2Frac.title}`,
      });
    }

    return {
      methodName: 'Two-Step Base Conversion (Source → Decimal → Target)',
      summary: `${normalizedInput}${sourceSystem.radixSubscript} → ${decimalString}₁₀ → ${result}${targetSystem.radixSubscript}`,
      sections,
    };
  }

  if (sourceBase === 'decimal') {
    const sections = [buildRepeatedDivisionSection(integerPart, targetBase)];
    if (hasFraction) {
      sections.push(buildRepeatedMultiplicationSection(fractionPart, targetBase));
    }
    return {
      methodName: hasFraction
        ? `Repeated Division & Multiplication by ${targetSystem.radix}`
        : `Repeated Division by ${targetSystem.radix}`,
      summary: `${normalizedInput}₁₀ = ${result}${targetSystem.radixSubscript}`,
      sections,
    };
  }

  if (targetBase === 'decimal') {
    const section = buildPositionalWeightsSection(
      integerPart,
      fractionPart,
      sourceBase
    );
    return {
      methodName: 'Positional Weight Expansion',
      summary: `${normalizedInput}${sourceSystem.radixSubscript} = ${result}₁₀`,
      sections: [section],
    };
  }

  if (sourceBase === 'binary' && targetBase === 'octal') {
    const section = buildBinaryGroupingSection(integerPart, fractionPart, 'octal');
    return {
      methodName: '3-Bit Binary Grouping',
      summary: `${normalizedInput}₂ = ${result}₈`,
      sections: [section],
    };
  }

  if (sourceBase === 'binary' && targetBase === 'hexadecimal') {
    const section = buildBinaryGroupingSection(
      integerPart,
      fractionPart,
      'hexadecimal'
    );
    return {
      methodName: '4-Bit Binary Grouping',
      summary: `${normalizedInput}₂ = ${result}₁₆`,
      sections: [section],
    };
  }

  if (sourceBase === 'octal' && targetBase === 'binary') {
    const section = buildToBinaryMappingSection(integerPart, fractionPart, 'octal');
    return {
      methodName: '3-Bit Octal-to-Binary Mapping',
      summary: `${normalizedInput}₈ = ${result}₂`,
      sections: [section],
    };
  }

  if (sourceBase === 'hexadecimal' && targetBase === 'binary') {
    const section = buildToBinaryMappingSection(
      integerPart,
      fractionPart,
      'hexadecimal'
    );
    return {
      methodName: '4-Bit Hex-to-Binary Mapping',
      summary: `${normalizedInput}₁₆ = ${result}₂`,
      sections: [section],
    };
  }

  if (sourceBase === 'octal' && targetBase === 'hexadecimal') {
    const step1 = buildToBinaryMappingSection(integerPart, fractionPart, 'octal');
    const step2 = buildBinaryGroupingSection(
      step1.integerResult,
      step1.fractionResult,
      'hexadecimal'
    );
    return {
      methodName: 'Two-Step Bridge: Octal → Binary → Hexadecimal',
      summary: `${normalizedInput}₈ → ${step1.result}₂ → ${result}₁₆`,
      sections: [
        { ...step1, title: `Step 1: ${step1.title}` },
        { ...step2, title: `Step 2: ${step2.title}` },
      ],
    };
  }

  if (sourceBase === 'hexadecimal' && targetBase === 'octal') {
    const step1 = buildToBinaryMappingSection(
      integerPart,
      fractionPart,
      'hexadecimal'
    );
    const step2 = buildBinaryGroupingSection(
      step1.integerResult,
      step1.fractionResult,
      'octal'
    );
    return {
      methodName: 'Two-Step Bridge: Hexadecimal → Binary → Octal',
      summary: `${normalizedInput}₁₆ → ${step1.result}₂ → ${result}₈`,
      sections: [
        { ...step1, title: `Step 1: ${step1.title}` },
        { ...step2, title: `Step 2: ${step2.title}` },
      ],
    };
  }

  const fallbackFrac = convertFractionFromRational(
    conversion.fracNum,
    conversion.fracDen,
    targetSystem.radix
  );
  return {
    methodName: 'Conversion',
    summary: `${normalizedInput}${sourceSystem.radixSubscript} = ${result}${targetSystem.radixSubscript}`,
    sections: fallbackFrac ? [] : [],
  };
}
