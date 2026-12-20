import {
  MAX_FRACTION_DIGITS,
  bigIntToChar,
  bigIntToString,
  charToBigInt,
  convertRationalToBase,
  stringToBigInt,
} from './converter.js';
import { NUMBER_SYSTEMS, validateInput } from './validator.js';

export const COMPLEMENT_TYPES = [
  {
    id: 'ones',
    name: "1's Complement",
    base: 'binary',
    isRadixMinusOne: true,
  },
  {
    id: 'twos',
    name: "2's Complement",
    base: 'binary',
    isRadixMinusOne: false,
  },
  {
    id: 'sevens',
    name: "7's Complement",
    base: 'octal',
    isRadixMinusOne: true,
  },
  {
    id: 'eights',
    name: "8's Complement",
    base: 'octal',
    isRadixMinusOne: false,
  },
  {
    id: 'nines',
    name: "9's Complement",
    base: 'decimal',
    isRadixMinusOne: true,
  },
  {
    id: 'tens',
    name: "10's Complement",
    base: 'decimal',
    isRadixMinusOne: false,
  },
  {
    id: 'fifteens',
    name: "15's Complement",
    base: 'hexadecimal',
    isRadixMinusOne: true,
  },
  {
    id: 'sixteens',
    name: "16's Complement",
    base: 'hexadecimal',
    isRadixMinusOne: false,
  },
];

export function computeComplement(rawInput, complementId, inputBase = null) {
  const config = COMPLEMENT_TYPES.find((c) => c.id === complementId);
  if (!config) {
    return { valid: false, error: `Unsupported complement type: "${complementId}".` };
  }

  const sourceBase = inputBase || config.base;
  const sourceSystem = NUMBER_SYSTEMS[sourceBase];
  const system = NUMBER_SYSTEMS[config.base];

  if (!sourceSystem) {
    return { valid: false, error: `Unsupported input base: "${sourceBase}".` };
  }

  const trimmed = typeof rawInput === 'string' ? rawInput.trim() : '';
  const isNegative = trimmed.startsWith('-');
  const unsignedRaw = isNegative ? trimmed.slice(1).trim() : trimmed;

  if (isNegative && unsignedRaw.length === 0) {
    return {
      valid: false,
      error: 'Please enter digits after the "-" sign.',
    };
  }

  if (unsignedRaw.endsWith('.')) {
    return {
      valid: false,
      error: 'Please enter digits after the radix point.',
    };
  }

  const validation = validateInput(unsignedRaw, sourceBase);
  if (!validation.valid) {
    return validation;
  }

  const parts = validation.cleaned.split('.');
  const rawIntStr = parts[0] === '' ? '0' : parts[0];
  const rawFracStr = parts.length === 2 ? parts[1] : '';
  const rawHasDot = rawFracStr.length > 0;
  const cleanSourceDisplay = rawHasDot ? `${rawIntStr}.${rawFracStr}` : rawIntStr;
  const displayInput = isNegative ? `-${cleanSourceDisplay}` : cleanSourceDisplay;

  let intStr = rawIntStr;
  let fracStr = rawFracStr;
  let hasDot = rawHasDot;
  let conversionStep = null;

  if (sourceBase !== config.base) {
    const intBigInt = stringToBigInt(validation.integerPart, sourceSystem.radix);
    const fracNum = validation.hasFraction
      ? stringToBigInt(validation.fractionPart, sourceSystem.radix)
      : 0n;
    const fracDen = validation.hasFraction
      ? BigInt(sourceSystem.radix) ** BigInt(validation.fractionPart.length)
      : 1n;

    const converted = convertRationalToBase(
      intBigInt,
      fracNum,
      fracDen,
      system.radix,
      MAX_FRACTION_DIGITS
    );

    intStr = converted.integerResult;
    fracStr = converted.fractionResult;
    hasDot = fracStr.length > 0;

    conversionStep = {
      title: `Convert ${sourceSystem.name} to ${system.name}`,
      expression: `${cleanSourceDisplay}${sourceSystem.radixSubscript} = ${converted.result}${system.radixSubscript}`,
      isTruncated: converted.isTruncated,
    };
  }

  const targetDigitsDisplay = hasDot ? `${intStr}.${fracStr}` : intStr;
  const intCount = intStr.length;
  const fracCount = fracStr.length;
  const totalDigits = intCount + fracCount;
  const maxDigit = BigInt(system.radix - 1);

  const digitSteps = [];
  const diminishedIntDigits = [];
  const diminishedFracDigits = [];

  for (let i = 0; i < intCount; i += 1) {
    const ch = intStr[i];
    const compChar = bigIntToChar(maxDigit - charToBigInt(ch));
    diminishedIntDigits.push(compChar);
    digitSteps.push({
      key: `int-${i}`,
      original: ch,
      complementDigit: compChar,
      explanation:
        config.base === 'binary'
          ? `Invert integer bit ${ch} (1 − ${ch}) = ${compChar}`
          : `${maxDigit.toString()} − ${ch} = ${compChar}`,
    });
  }

  for (let j = 0; j < fracCount; j += 1) {
    const ch = fracStr[j];
    const compChar = bigIntToChar(maxDigit - charToBigInt(ch));
    diminishedFracDigits.push(compChar);
    digitSteps.push({
      key: `frac-${j}`,
      original: ch,
      complementDigit: compChar,
      explanation:
        config.base === 'binary'
          ? `Invert fractional bit ${ch} (1 − ${ch}) = ${compChar}`
          : `${maxDigit.toString()} − ${ch} = ${compChar}`,
    });
  }

  const dimIntStr = diminishedIntDigits.join('');
  const dimFracStr = diminishedFracDigits.join('');
  const diminishedResult = hasDot ? `${dimIntStr}.${dimFracStr}` : dimIntStr;

  if (config.isRadixMinusOne) {
    return {
      valid: true,
      config,
      system,
      sourceSystem,
      input: displayInput,
      convertedTargetInput: targetDigitsDisplay,
      isNegative,
      digitCount: totalDigits,
      diminishedResult,
      result: diminishedResult,
      overflowCarry: false,
      steps: {
        title: `${config.name} Calculation Steps`,
        intro: isNegative
          ? `Negative input (${displayInput}${sourceSystem.radixSubscript}) detected. In ${config.name}, −N is represented by taking the ${config.name} of its ${system.name} magnitude ${targetDigitsDisplay}${system.radixSubscript}.`
          : config.base === 'binary'
            ? `To find the 1's Complement, invert every bit of the binary number (0 becomes 1, and 1 becomes 0) on both sides of the radix point.`
            : `To find the ${config.name}, subtract each digit of ${targetDigitsDisplay}${system.radixSubscript} from ${maxDigit.toString()}.`,
        conversionStep,
        digitSteps,
        addOneStep: null,
        summary: `Final ${config.name}: ${diminishedResult}${system.radixSubscript}`,
      },
    };
  }

  const dimCombined = dimIntStr + dimFracStr;
  const diminishedBigInt = stringToBigInt(dimCombined, system.radix);
  const plusOneBigInt = diminishedBigInt + 1n;
  const rawPlusOne = bigIntToString(plusOneBigInt, system.radix);
  const overflowCarry = rawPlusOne.length > totalDigits;
  const finalCombined = overflowCarry
    ? rawPlusOne.slice(rawPlusOne.length - totalDigits)
    : rawPlusOne.padStart(totalDigits, '0');

  const finalIntStr = finalCombined.slice(0, intCount);
  const finalFracStr = finalCombined.slice(intCount);
  const finalResult = hasDot ? `${finalIntStr}.${finalFracStr}` : finalIntStr;

  const diminishedName =
    config.base === 'binary'
      ? "1's Complement"
      : config.base === 'octal'
        ? "7's Complement"
        : config.base === 'hexadecimal'
          ? "15's Complement"
          : "9's Complement";

  const unitStr = hasDot ? `0.${'0'.repeat(fracCount - 1)}1` : '1';

  const addOneExplanation = overflowCarry
    ? `Adding ${unitStr} to ${diminishedResult}${system.radixSubscript} overflows the ${intCount}-digit integer width; discarding the carry (1) yields ${finalResult}${system.radixSubscript}.`
    : `Adding ${unitStr} to ${diminishedResult}${system.radixSubscript} gives ${finalResult}${system.radixSubscript}.`;

  return {
    valid: true,
    config,
    system,
    sourceSystem,
    input: displayInput,
    convertedTargetInput: targetDigitsDisplay,
    isNegative,
    digitCount: totalDigits,
    diminishedResult,
    result: finalResult,
    overflowCarry,
    steps: {
      title: `${config.name} Calculation Steps`,
      intro: isNegative
        ? `Negative input (${displayInput}${sourceSystem.radixSubscript}) detected. In ${config.name}, −N is represented by taking the ${diminishedName} of its ${system.name} magnitude ${targetDigitsDisplay}${system.radixSubscript} and adding ${unitStr} to the rightmost digit.`
        : `To find the ${config.name}, first compute the ${diminishedName} and then add ${unitStr} to the least significant digit.`,
      conversionStep,
      digitSteps,
      addOneStep: {
        title: `Add ${unitStr} to ${diminishedName}`,
        expression: `${diminishedResult} + ${unitStr} = ${finalResult}`,
        explanation: addOneExplanation,
      },
      summary: `Final ${config.name}: ${finalResult}${system.radixSubscript}`,
    },
  };
}
