import {
  bigIntToString,
  convertRationalToBase,
  stringToBigInt,
} from './converter.js';
import {
  stripLeadingZeros,
  stripTrailingZeros,
  validateInput,
} from './validator.js';

export const MAX_BINARY_BITS = 64;

export const NOT_BIT_LENGTHS = [4, 8, 16, 32, 64];

export const BITWISE_OPERATIONS = [
  { id: 'and', symbol: '&', label: 'AND', group: 'bitwise' },
  { id: 'or', symbol: '|', label: 'OR', group: 'bitwise' },
  { id: 'xor', symbol: '^', label: 'XOR', group: 'bitwise' },
  { id: 'not', symbol: '~', label: 'NOT', group: 'bitwise' },
  { id: 'shl', symbol: '<<', label: 'Left Shift', group: 'bitwise' },
  { id: 'shr', symbol: '>>', label: 'Right Shift', group: 'bitwise' },
];

const OP_BY_ID = Object.fromEntries(
  BITWISE_OPERATIONS.map((op) => [op.id, op])
);

function validateBinary(rawInput, label) {
  const trimmed = typeof rawInput === 'string' ? rawInput.trim() : '';
  const isNegative = trimmed.startsWith('-');
  const unsignedRaw = isNegative ? trimmed.slice(1).trim() : trimmed;

  if (isNegative && unsignedRaw.length === 0) {
    return {
      valid: false,
      error: `${label}: Please enter binary digits after the "-" sign.`,
    };
  }

  const res = validateInput(unsignedRaw, 'binary');
  if (!res.valid) {
    return { valid: false, error: `${label}: ${res.error}` };
  }
  const totalBits = res.integerPart.length + res.fractionPart.length;
  if (totalBits > MAX_BINARY_BITS) {
    return {
      valid: false,
      error: `${label}: Maximum ${MAX_BINARY_BITS} binary bits are supported.`,
    };
  }
  const isZero = res.integerPart === '0' && !res.hasFraction;
  const effectiveNegative = isNegative && !isZero;

  return {
    valid: true,
    isNegative: effectiveNegative,
    bits: effectiveNegative ? `-${res.normalized}` : res.normalized,
    unsignedBits: res.normalized,
    intPart: res.integerPart,
    fracPart: res.fractionPart,
    hasFraction: res.hasFraction,
  };
}

function binaryPartsToDecimal(intPart, fracPart, isNegative = false) {
  const intBig = stringToBigInt(intPart, 2);
  let magStr;
  if (!fracPart) {
    magStr = intBig.toString();
  } else {
    const fracNum = stringToBigInt(fracPart, 2);
    const fracDen = 2n ** BigInt(fracPart.length);
    magStr = convertRationalToBase(intBig, fracNum, fracDen, 10, 32).result;
  }
  if (isNegative && magStr !== '0') {
    return `-${magStr}`;
  }
  return magStr;
}

function toFixedTwosComplementBits(val, intWidth, fracWidth) {
  const totalBits = intWidth + fracWidth;
  const intPad = val.intPart.padStart(intWidth, '0');
  const fracPad = val.fracPart.padEnd(fracWidth, '0');
  const combined = intPad + fracPad;

  if (!val.isNegative) {
    return { intBits: intPad, fracBits: fracPad, combined };
  }

  const mag = stringToBigInt(combined, 2);
  const modulus = 1n << BigInt(totalBits);
  const twosVal = (modulus - (mag % modulus)) % modulus;
  const twosStr = bigIntToString(twosVal, 2).padStart(totalBits, '0');
  return {
    intBits: twosStr.slice(0, intWidth),
    fracBits: twosStr.slice(intWidth),
    combined: twosStr,
  };
}

function validateShiftAmount(rawInput) {
  const raw = String(rawInput ?? '').trim();
  if (!/^\d+$/.test(raw)) {
    return {
      valid: false,
      error: 'Shift Amount: Enter a whole decimal number (for example 2).',
    };
  }
  const amount = Number(raw);
  if (amount > MAX_BINARY_BITS) {
    return {
      valid: false,
      error: `Shift Amount: Maximum ${MAX_BINARY_BITS} bits are supported.`,
    };
  }
  return { valid: true, amount, raw: String(amount) };
}

export function performBitwiseOperation(rawA, rawB, operation, options = {}) {
  const op = OP_BY_ID[operation];
  if (!op) {
    return { valid: false, error: `Unsupported operation: "${operation}".` };
  }

  const valA = validateBinary(rawA, 'First number');
  if (!valA.valid) return valA;

  const a = valA.bits;
  const decimalA = binaryPartsToDecimal(
    valA.intPart,
    valA.fracPart,
    valA.isNegative
  );

  if (operation === 'not') {
    const bitLength = Number(options.bitLength ?? 8);
    if (!Number.isInteger(bitLength) || bitLength < 1 || bitLength > 128) {
      return {
        valid: false,
        error: 'Bit Length must be a whole number between 1 and 128.',
      };
    }
    if (valA.intPart.length > bitLength) {
      return {
        valid: false,
        error: `Integer part needs ${valA.intPart.length} bits, but Bit Length is ${bitLength}. Increase Bit Length to at least ${valA.intPart.length}.`,
      };
    }

    const repA = toFixedTwosComplementBits(valA, bitLength, valA.fracPart.length);
    const paddedInt = repA.intBits;
    const fracBits = repA.fracBits;
    const rows = [];
    let invertedInt = '';
    let invertedFrac = '';

    for (let i = 0; i < bitLength; i += 1) {
      const bit = paddedInt[i];
      const inv = bit === '0' ? '1' : '0';
      invertedInt += inv;
      rows.push([`Bit ${bitLength - 1 - i}`, bit, inv]);
    }

    for (let j = 0; j < fracBits.length; j += 1) {
      const bit = fracBits[j];
      const inv = bit === '0' ? '1' : '0';
      invertedFrac += inv;
      rows.push([`Bit -${j + 1}`, bit, inv]);
    }

    const inverted = valA.hasFraction
      ? `${invertedInt}.${invertedFrac}`
      : invertedInt;
    const paddedDisplay = valA.hasFraction
      ? `${paddedInt}.${fracBits}`
      : paddedInt;
    const decimalResult = binaryPartsToDecimal(invertedInt, invertedFrac);

    return {
      valid: true,
      operation,
      operatorSymbol: op.symbol,
      label: op.label,
      operandA: a,
      operandB: null,
      bitLength,
      result: inverted,
      decimalA,
      decimalB: null,
      decimalResult,
      steps: {
        title: `${op.label} Calculation Steps`,
        methodName: `Bitwise NOT (${bitLength}-bit${valA.hasFraction ? ' + fraction' : ''})`,
        summary: `~${paddedDisplay}₂ = ${inverted}₂`,
        sections: [
          {
            title: `Step 1: Invert Every Bit (${bitLength}-bit integer width)`,
            description:
              (valA.isNegative
                ? `Represent negative input ${a}₂ in ${bitLength}-bit Two's Complement (${paddedDisplay}₂), then invert every bit (0 → 1, 1 → 0).`
                : 'Write the integer part with leading zeros to the chosen bit length, then invert every bit (0 → 1, 1 → 0).' +
                  (paddedDisplay !== a ? ` Padded input: ${paddedDisplay}₂.` : '')),
            headers: ['Bit Position', 'Input Bit', 'Inverted Bit'],
            rows,
            resultLabel: 'Bitwise NOT Result',
            result: `${inverted}₂`,
          },
        ],
      },
    };
  }

  if (operation === 'shl' || operation === 'shr') {
    const shift = validateShiftAmount(rawB);
    if (!shift.valid) return shift;

    const { amount } = shift;
    const isLeft = operation === 'shl';
    const unsignedA = valA.unsignedBits;
    let unsignedResult;
    let resInt;
    let resFrac = '';

    if (amount === 0) {
      unsignedResult = unsignedA;
      resInt = valA.intPart;
      resFrac = valA.fracPart;
    } else if (!valA.hasFraction) {
      if (isLeft) {
        unsignedResult = unsignedA + '0'.repeat(amount);
      } else {
        unsignedResult =
          amount >= unsignedA.length
            ? '0'
            : unsignedA.slice(0, unsignedA.length - amount);
      }
      resInt = unsignedResult;
    } else {
      let digits = valA.intPart + valA.fracPart;
      let pointIndex = valA.intPart.length;

      if (isLeft) {
        pointIndex += amount;
        if (pointIndex > digits.length) {
          digits += '0'.repeat(pointIndex - digits.length);
        }
      } else {
        pointIndex -= amount;
        if (pointIndex < 0) {
          digits = '0'.repeat(-pointIndex) + digits;
          pointIndex = 0;
        }
      }

      const rawInt = digits.slice(0, pointIndex) || '0';
      const rawFrac = digits.slice(pointIndex);
      resInt = stripLeadingZeros(rawInt);
      resFrac = stripTrailingZeros(rawFrac);
      unsignedResult = resFrac.length > 0 ? `${resInt}.${resFrac}` : resInt;
    }

    const isResultZero = resInt === '0' && resFrac.length === 0;
    const result =
      valA.isNegative && !isResultZero ? `-${unsignedResult}` : unsignedResult;
    const decimalResult = binaryPartsToDecimal(
      resInt,
      resFrac,
      valA.isNegative && !isResultZero
    );
    const dropped =
      !valA.hasFraction && !isLeft && amount > 0
        ? unsignedA.slice(Math.max(0, unsignedA.length - amount))
        : '';
    const bitWord = (n) => `${n} bit${n === 1 ? '' : 's'}`;

    let rowLabel;
    let description;
    if (amount === 0) {
      rowLabel = 'No shift (0 bits)';
      description = 'A shift by 0 bits leaves the number unchanged.';
    } else if (isLeft) {
      rowLabel = valA.hasFraction
        ? `Left shift by ${amount} (move radix point ${bitWord(amount)} right)`
        : `Left shift by ${amount} (append ${bitWord(amount)} of 0 on the right)`;
      description = valA.hasFraction
        ? `A left shift by ${amount} moves the radix point ${bitWord(amount)} to the right (multiplying by 2^${amount}).`
        : `A left shift by ${amount} moves every bit ${bitWord(amount)} to the left and inserts ${amount} zero${amount === 1 ? '' : 's'} on the right. This is the same as multiplying by 2^${amount}.`;
    } else {
      rowLabel = valA.hasFraction
        ? `Right shift by ${amount} (move radix point ${bitWord(amount)} left)`
        : `Right shift by ${amount} (remove ${bitWord(amount)} on the right, pad left with 0)`;
      description = valA.hasFraction
        ? `A right shift by ${amount} moves the radix point ${bitWord(amount)} to the left (dividing by 2^${amount}).`
        : `A right shift by ${amount} removes the ${amount} least significant bit${amount === 1 ? '' : 's'} and fills the left side with 0. This is the same as integer division by 2^${amount}.` +
          (dropped ? ` Removed bits: ${dropped}₂.` : '');
    }

    const rows = [
      ['Original (A)', a],
      [rowLabel, result],
    ];

    return {
      valid: true,
      operation,
      operatorSymbol: op.symbol,
      label: op.label,
      operandA: a,
      operandB: shift.raw,
      bitLength: null,
      result,
      decimalA,
      decimalB: null,
      decimalResult,
      steps: {
        title: `${op.label} Calculation Steps`,
        methodName: isLeft ? 'Binary Left Shift' : 'Binary Right Shift',
        summary: `${a}₂ ${op.symbol} ${amount} = ${result}₂`,
        sections: [
          {
            title: `Step 1: ${isLeft ? 'Left' : 'Right'} Shift by ${amount}`,
            description,
            headers: ['Step', 'Binary Value'],
            rows,
            resultLabel: `${op.label} Result`,
            result: `${result}₂`,
          },
        ],
      },
    };
  }

  const valB = validateBinary(rawB, 'Second number');
  if (!valB.valid) return valB;

  const b = valB.bits;
  const decimalB = binaryPartsToDecimal(
    valB.intPart,
    valB.fracPart,
    valB.isNegative
  );

  const hasNeg = valA.isNegative || valB.isNegative;
  const intWidth = Math.max(
    valA.intPart.length + (valA.isNegative ? 1 : 0),
    valB.intPart.length + (valB.isNegative ? 1 : 0)
  );
  const fracWidth = Math.max(valA.fracPart.length, valB.fracPart.length);

  const repA = toFixedTwosComplementBits(valA, intWidth, fracWidth);
  const repB = toFixedTwosComplementBits(valB, intWidth, fracWidth);

  const applyBitOp = (ab, bb) => {
    if (operation === 'and') return ab === '1' && bb === '1' ? '1' : '0';
    if (operation === 'or') return ab === '1' || bb === '1' ? '1' : '0';
    return ab === bb ? '0' : '1';
  };

  const rows = [];
  let outInt = '';
  let outFrac = '';

  for (let i = 0; i < intWidth; i += 1) {
    const ab = repA.intBits[i];
    const bb = repB.intBits[i];
    const rb = applyBitOp(ab, bb);
    outInt += rb;
    const rule =
      operation === 'xor'
        ? `${ab} ⊕ ${bb} = ${rb}`
        : `${ab} ${op.symbol} ${bb} = ${rb}`;
    rows.push([`Bit ${intWidth - 1 - i}`, ab, bb, rb, rule]);
  }

  for (let j = 0; j < fracWidth; j += 1) {
    const ab = repA.fracBits[j];
    const bb = repB.fracBits[j];
    const rb = applyBitOp(ab, bb);
    outFrac += rb;
    const rule =
      operation === 'xor'
        ? `${ab} ⊕ ${bb} = ${rb}`
        : `${ab} ${op.symbol} ${bb} = ${rb}`;
    rows.push([`Bit -${j + 1}`, ab, bb, rb, rule]);
  }

  const out = fracWidth > 0 ? `${outInt}.${outFrac}` : outInt;
  const aAligned =
    fracWidth > 0 ? `${repA.intBits}.${repA.fracBits}` : repA.intBits;
  const bAligned =
    fracWidth > 0 ? `${repB.intBits}.${repB.fracBits}` : repB.intBits;
  const decimalResult = binaryPartsToDecimal(outInt, outFrac);

  return {
    valid: true,
    operation,
    operatorSymbol: op.symbol,
    label: op.label,
    operandA: a,
    operandB: b,
    bitLength: intWidth + fracWidth,
    result: out,
    decimalA,
    decimalB,
    decimalResult,
    steps: {
      title: `${op.label} Calculation Steps`,
      methodName: `Bitwise ${op.label} (${intWidth + fracWidth}-bit)`,
      summary: `${aAligned}₂ ${op.symbol} ${bAligned}₂ = ${out}₂`,
      sections: [
        {
          title: `Step 1: Align Operands and Apply ${op.label} Bit by Bit`,
          description: hasNeg
            ? `Convert negative operand(s) to ${intWidth}-bit Two's Complement (${aAligned}₂ and ${bAligned}₂), then apply ${op.label} bit by bit.`
            : fracWidth > 0
              ? `Align both operands at the radix point (${intWidth} integer bits, ${fracWidth} fractional bits), then apply ${op.label} bit by bit.`
              : `Pad the shorter operand with leading zeros to ${intWidth} bits, then apply ${op.label} to each pair of bits.` +
                (aAligned !== a || bAligned !== b
                  ? ` Aligned inputs: ${aAligned}₂ and ${bAligned}₂.`
                  : ''),
          headers: ['Bit Position', 'A Bit', 'B Bit', 'Result Bit', 'Rule'],
          rows,
          resultLabel: `${op.label} Result`,
          result: `${out}₂`,
        },
      ],
    },
  };
}
