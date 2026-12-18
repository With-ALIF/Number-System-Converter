import { stringToBigInt } from './converter.js';
import { validateInput } from './validator.js';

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
  const res = validateInput(rawInput, 'binary');
  if (!res.valid) {
    return { valid: false, error: `${label}: ${res.error}` };
  }
  if (res.hasFraction) {
    return {
      valid: false,
      error: `${label}: Enter a whole binary number (without a radix point).`,
    };
  }
  const bits = res.normalized;
  if (bits.length > MAX_BINARY_BITS) {
    return {
      valid: false,
      error: `${label}: Maximum ${MAX_BINARY_BITS} binary bits are supported.`,
    };
  }
  return { valid: true, bits };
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
  const aBig = stringToBigInt(a, 2);

  if (operation === 'not') {
    const bitLength = Number(options.bitLength ?? 8);
    if (!Number.isInteger(bitLength) || bitLength < 1 || bitLength > 128) {
      return {
        valid: false,
        error: 'Bit Length must be a whole number between 1 and 128.',
      };
    }
    if (a.length > bitLength) {
      return {
        valid: false,
        error: `Input needs ${a.length} bits, but Bit Length is ${bitLength}. Increase Bit Length to at least ${a.length}.`,
      };
    }

    const padded = a.padStart(bitLength, '0');
    const rows = [];
    let inverted = '';

    for (let i = 0; i < bitLength; i += 1) {
      const bit = padded[i];
      const inv = bit === '0' ? '1' : '0';
      inverted += inv;
      rows.push([`Bit ${bitLength - 1 - i}`, bit, inv]);
    }

    const resultBig = stringToBigInt(inverted, 2);

    return {
      valid: true,
      operation,
      operatorSymbol: op.symbol,
      label: op.label,
      operandA: a,
      operandB: null,
      bitLength,
      result: inverted,
      decimalA: aBig.toString(),
      decimalB: null,
      decimalResult: resultBig.toString(),
      steps: {
        title: `${op.label} Calculation Steps`,
        methodName: `Bitwise NOT (${bitLength}-bit)`,
        summary: `~${padded}₂ = ${inverted}₂`,
        sections: [
          {
            title: `Step 1: Invert Every Bit (${bitLength}-bit width)`,
            description:
              'Write the input with leading zeros to the chosen bit length, then invert every bit (0 → 1, 1 → 0).' +
              (padded !== a ? ` Padded input: ${padded}₂.` : ''),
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
    let result;

    if (amount === 0) {
      result = a;
    } else if (isLeft) {
      result = a + '0'.repeat(amount);
    } else {
      result = amount >= a.length ? '0' : a.slice(0, a.length - amount);
    }

    const resultBig = stringToBigInt(result, 2);
    const dropped = !isLeft && amount > 0 ? a.slice(Math.max(0, a.length - amount)) : '';
    const bitWord = (n) => `${n} bit${n === 1 ? '' : 's'}`;

    let rowLabel;
    let description;
    if (amount === 0) {
      rowLabel = 'No shift (0 bits)';
      description = 'A shift by 0 bits leaves the number unchanged.';
    } else if (isLeft) {
      rowLabel = `Left shift by ${amount} (append ${bitWord(amount)} of 0 on the right)`;
      description = `A left shift by ${amount} moves every bit ${bitWord(amount)} to the left and inserts ${amount} zero${amount === 1 ? '' : 's'} on the right. This is the same as multiplying by 2^${amount}.`;
    } else {
      rowLabel = `Right shift by ${amount} (remove ${bitWord(amount)} on the right, pad left with 0)`;
      description = `A right shift by ${amount} removes the ${amount} least significant bit${amount === 1 ? '' : 's'} and fills the left side with 0. This is the same as integer division by 2^${amount}.` +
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
      decimalA: aBig.toString(),
      decimalB: null,
      decimalResult: resultBig.toString(),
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
  const bBig = stringToBigInt(b, 2);

  const width = Math.max(a.length, b.length);
  const aPad = a.padStart(width, '0');
  const bPad = b.padStart(width, '0');
  const rows = [];
  let out = '';

  for (let i = 0; i < width; i += 1) {
    const ab = aPad[i];
    const bb = bPad[i];
    let rb;
    if (operation === 'and') rb = ab === '1' && bb === '1' ? '1' : '0';
    else if (operation === 'or') rb = ab === '1' || bb === '1' ? '1' : '0';
    else rb = ab === bb ? '0' : '1';

    out += rb;
    const rule =
      operation === 'xor'
        ? `${ab} ⊕ ${bb} = ${rb}`
        : `${ab} ${op.symbol} ${bb} = ${rb}`;
    rows.push([`Bit ${width - 1 - i}`, ab, bb, rb, rule]);
  }

  const resultBig = stringToBigInt(out, 2);

  return {
    valid: true,
    operation,
    operatorSymbol: op.symbol,
    label: op.label,
    operandA: a,
    operandB: b,
    bitLength: width,
    result: out,
    decimalA: aBig.toString(),
    decimalB: bBig.toString(),
    decimalResult: resultBig.toString(),
    steps: {
      title: `${op.label} Calculation Steps`,
      methodName: `Bitwise ${op.label} (${width}-bit)`,
      summary: `${aPad}₂ ${op.symbol} ${bPad}₂ = ${out}₂`,
      sections: [
        {
          title: `Step 1: Align Operands and Apply ${op.label} Bit by Bit`,
          description:
            `Pad the shorter operand with leading zeros to ${width} bits, then apply ${op.label} to each pair of bits.` +
            (aPad !== a || bPad !== b
              ? ` Aligned inputs: ${aPad}₂ and ${bPad}₂.`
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
