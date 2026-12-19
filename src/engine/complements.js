import {
  bigIntToChar,
  bigIntToString,
  charToBigInt,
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

export function computeComplement(rawInput, complementId) {
  const config = COMPLEMENT_TYPES.find((c) => c.id === complementId);
  if (!config) {
    return { valid: false, error: `Unsupported complement type: "${complementId}".` };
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

  const validation = validateInput(unsignedRaw, config.base);
  if (!validation.valid) {
    return validation;
  }

  const system = NUMBER_SYSTEMS[config.base];
  const parts = validation.cleaned.split('.');
  const intStr = parts[0] === '' ? '0' : parts[0];
  const fracStr = parts.length === 2 ? parts[1] : '';
  const hasDot = fracStr.length > 0;
  const cleanDigitsDisplay = hasDot ? `${intStr}.${fracStr}` : intStr;
  const displayInput = isNegative ? `-${cleanDigitsDisplay}` : cleanDigitsDisplay;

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
      input: displayInput,
      isNegative,
      digitCount: totalDigits,
      diminishedResult,
      result: diminishedResult,
      overflowCarry: false,
      steps: {
        title: `${config.name} Calculation Steps`,
        intro: isNegative
          ? `Negative input (${displayInput}${system.radixSubscript}) detected. In ${config.name}, −N is represented by taking the ${config.name} of its magnitude ${cleanDigitsDisplay}${system.radixSubscript}.`
          : config.base === 'binary'
            ? `To find the 1's Complement, invert every bit of the binary number (0 becomes 1, and 1 becomes 0) on both sides of the radix point.`
            : `To find the ${config.name}, subtract each digit of ${cleanDigitsDisplay}${system.radixSubscript} from ${maxDigit.toString()}.`,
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
    input: displayInput,
    isNegative,
    digitCount: totalDigits,
    diminishedResult,
    result: finalResult,
    overflowCarry,
    steps: {
      title: `${config.name} Calculation Steps`,
      intro: isNegative
        ? `Negative input (${displayInput}${system.radixSubscript}) detected. In ${config.name}, −N is represented by taking the ${diminishedName} of its magnitude ${cleanDigitsDisplay}${system.radixSubscript} and adding ${unitStr} to the rightmost digit.`
        : `To find the ${config.name}, first compute the ${diminishedName} and then add ${unitStr} to the least significant digit.`,
      digitSteps,
      addOneStep: {
        title: `Step 2: Add ${unitStr} to ${diminishedName}`,
        expression: `${diminishedResult} + ${unitStr} = ${finalResult}`,
        explanation: addOneExplanation,
      },
      summary: `Final ${config.name}: ${finalResult}${system.radixSubscript}`,
    },
  };
}
