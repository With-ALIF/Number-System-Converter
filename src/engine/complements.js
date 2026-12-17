import { bigIntToChar, bigIntToString, charToBigInt, stringToBigInt } from './converter.js';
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
];

export function computeComplement(rawInput, complementId) {
  const config = COMPLEMENT_TYPES.find((c) => c.id === complementId);
  if (!config) {
    return { valid: false, error: `Unsupported complement type: "${complementId}".` };
  }

  const validation = validateInput(rawInput, config.base);
  if (!validation.valid) {
    return validation;
  }

  if (validation.hasFraction) {
    return {
      valid: false,
      error: 'Please enter a whole integer (without a radix point) for complements.',
    };
  }

  const system = NUMBER_SYSTEMS[config.base];
  const digitsStr = validation.cleaned;
  const digitCount = digitsStr.length;
  const maxDigit = BigInt(system.radix - 1);

  const digitSteps = [];
  const diminishedDigits = [];

  for (let i = 0; i < digitCount; i += 1) {
    const ch = digitsStr[i];
    const dVal = charToBigInt(ch);
    const compVal = maxDigit - dVal;
    const compChar = bigIntToChar(compVal);
    diminishedDigits.push(compChar);

    digitSteps.push({
      position: i + 1,
      original: ch,
      complementDigit: compChar,
      explanation:
        config.base === 'binary'
          ? `Invert bit ${ch} (1 − ${ch}) = ${compChar}`
          : `${maxDigit.toString()} − ${ch} = ${compChar}`,
    });
  }

  const diminishedResult = diminishedDigits.join('');

  if (config.isRadixMinusOne) {
    return {
      valid: true,
      config,
      system,
      input: digitsStr,
      digitCount,
      diminishedResult,
      result: diminishedResult,
      overflowCarry: false,
      steps: {
        title: `${config.name} Calculation Steps`,
        intro:
          config.base === 'binary'
            ? `To find the 1's Complement, invert every bit of the binary number (0 becomes 1, and 1 becomes 0).`
            : `To find the ${config.name}, subtract each digit of the ${digitCount}-digit number from ${maxDigit.toString()}.`,
        digitSteps,
        addOneStep: null,
        summary: `Final ${config.name}: ${diminishedResult}${system.radixSubscript}`,
      },
    };
  }

  const diminishedBigInt = stringToBigInt(diminishedResult, system.radix);
  const plusOneBigInt = diminishedBigInt + 1n;
  const rawPlusOne = bigIntToString(plusOneBigInt, system.radix);
  const overflowCarry = rawPlusOne.length > digitCount;
  const finalResult = overflowCarry
    ? rawPlusOne.slice(rawPlusOne.length - digitCount)
    : rawPlusOne.padStart(digitCount, '0');

  const diminishedName =
    config.base === 'binary'
      ? "1's Complement"
      : config.base === 'octal'
        ? "7's Complement"
        : "9's Complement";

  const addOneExplanation = overflowCarry
    ? `Adding 1 to ${diminishedResult}${system.radixSubscript} gives ${rawPlusOne}${system.radixSubscript}. Discarding the overflow carry (1) for ${digitCount}-digit width yields ${finalResult}${system.radixSubscript}.`
    : `Adding 1 to ${diminishedResult}${system.radixSubscript} gives ${finalResult}${system.radixSubscript}.`;

  return {
    valid: true,
    config,
    system,
    input: digitsStr,
    digitCount,
    diminishedResult,
    result: finalResult,
    overflowCarry,
    steps: {
      title: `${config.name} Calculation Steps`,
      intro: `To find the ${config.name}, first compute the ${diminishedName} and then add 1 to the result.`,
      digitSteps,
      addOneStep: {
        title: `Step 2: Add 1 to ${diminishedName}`,
        expression: `${diminishedResult} + 1 = ${finalResult}`,
        explanation: addOneExplanation,
      },
      summary: `Final ${config.name}: ${finalResult}${system.radixSubscript}`,
    },
  };
}
