import { bigIntToString, stringToBigInt } from './converter.js';
import { NUMBER_SYSTEMS, validateInput } from './validator.js';

export const COMP_ARITH_BASES = [
  NUMBER_SYSTEMS.decimal,
  NUMBER_SYSTEMS.octal,
  NUMBER_SYSTEMS.hexadecimal,
];

export const COMP_ARITH_METHODS = [
  { id: 'ones', name: "1's Complement" },
  { id: 'twos', name: "2's Complement" },
];

export const COMP_ARITH_OPERATIONS = [
  { id: 'add', symbol: '+', label: 'Addition (A + B)' },
  { id: 'sub', symbol: '−', label: 'Subtraction (A − B)' },
];

function validateSignedInt(rawInput, base, label) {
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
  if (res.hasFraction) {
    return {
      valid: false,
      error: `${label}: Please enter a whole integer.`,
    };
  }

  const isZero = res.integerPart === '0';
  const effectiveNegative = isNegative && !isZero;

  return {
    ...res,
    isNegative: effectiveNegative,
    normalized: effectiveNegative ? `-${res.normalized}` : res.normalized,
    unsignedNormalized: res.normalized,
  };
}

function invertBits(binStr) {
  let out = '';
  for (let i = 0; i < binStr.length; i += 1) {
    out += binStr[i] === '0' ? '1' : '0';
  }
  return out;
}

function fitsSignedNBits(val, n, method) {
  const limitPos = (1n << BigInt(n - 1)) - 1n;
  const limitNeg = method === 'ones' ? -limitPos : -(1n << BigInt(n - 1));
  return val >= limitNeg && val <= limitPos;
}

function selectBitLength(decA, decB, exactResult, method) {
  const candidates = [8, 16, 32, 64, 128];
  for (const n of candidates) {
    if (
      fitsSignedNBits(decA, n, method) &&
      fitsSignedNBits(decB, n, method) &&
      fitsSignedNBits(-decB, n, method) &&
      fitsSignedNBits(exactResult, n, method)
    ) {
      return n;
    }
  }
  const absMax = [decA, decB, exactResult]
    .map((v) => (v < 0n ? -v : v))
    .reduce((a, b) => (a >= b ? a : b));
  return bigIntToString(absMax, 2).length + 2;
}

function toSignedComplementBits(signedVal, bitLength, method) {
  const mag = signedVal < 0n ? -signedVal : signedVal;
  const magBin = bigIntToString(mag, 2).padStart(bitLength, '0');
  if (signedVal >= 0n) {
    return magBin;
  }
  const ones = invertBits(magBin);
  if (method === 'ones') {
    return ones;
  }
  return bigIntToString(stringToBigInt(ones, 2) + 1n, 2)
    .slice(-bitLength)
    .padStart(bitLength, '0');
}

export function performComplementOperation(
  rawA,
  rawB,
  baseA,
  baseB,
  method = 'twos',
  operation = 'sub'
) {
  if (method !== 'ones' && method !== 'twos') {
    return { valid: false, error: `Unsupported method: "${method}".` };
  }
  if (operation !== 'add' && operation !== 'sub') {
    return { valid: false, error: `Unsupported operation: "${operation}".` };
  }

  const sysA = NUMBER_SYSTEMS[baseA];
  const sysB = NUMBER_SYSTEMS[baseB];
  if (!sysA || !sysB) {
    return { valid: false, error: 'Unsupported number system selected.' };
  }

  const valA = validateSignedInt(rawA, baseA, 'First number');
  if (!valA.valid) return valA;

  const valB = validateSignedInt(rawB, baseB, 'Second number');
  if (!valB.valid) return valB;

  const magA = stringToBigInt(valA.unsignedNormalized, sysA.radix);
  const magB = stringToBigInt(valB.unsignedNormalized, sysB.radix);
  const decA = valA.isNegative ? -magA : magA;
  const decB = valB.isNegative ? -magB : magB;

  const isSub = operation === 'sub';
  const effectiveDecB = isSub ? -decB : decB;
  const exactResult = decA + effectiveDecB;

  const bitLength = selectBitLength(decA, decB, exactResult, method);

  const binA = toSignedComplementBits(decA, bitLength, method);
  const binB = toSignedComplementBits(decB, bitLength, method);
  const effectiveBinB = toSignedComplementBits(effectiveDecB, bitLength, method);

  const sumBig = stringToBigInt(binA, 2) + stringToBigInt(effectiveBinB, 2);
  const rawSumBin = bigIntToString(sumBig, 2);
  const hasCarry = rawSumBin.length > bitLength;
  const carryBit = hasCarry ? '1' : '0';
  const lowerBits = hasCarry
    ? rawSumBin.slice(rawSumBin.length - bitLength)
    : rawSumBin.padStart(bitLength, '0');

  let finalSignedBits = lowerBits;
  if (method === 'ones' && hasCarry) {
    const endAroundSum = stringToBigInt(lowerBits, 2) + 1n;
    finalSignedBits = bigIntToString(endAroundSum, 2)
      .slice(-bitLength)
      .padStart(bitLength, '0');
  }

  const signA = binA[0];
  const signEffB = effectiveBinB[0];
  const signSum = finalSignedBits[0];
  const hasOverflow = signA === signEffB && signSum !== signA;

  const isAllOnesZero =
    method === 'ones' && /^1+$/.test(finalSignedBits);
  const isNegative = signSum === '1' && !isAllOnesZero;

  let finalUnsignedBin;
  let carryRuleTitle;
  let carryRuleDesc;
  let carryRuleExpr;

  if (isAllOnesZero) {
    finalUnsignedBin = '0'.repeat(bitLength);
    carryRuleTitle = 'Step 4: Sign Bit & Carry Evaluation (Zero Result)';
    carryRuleDesc =
      "All bits are 1 (1's complement representation of 0). Taking the 1's complement yields 0.";
    carryRuleExpr = `~(${finalSignedBits}) = ${finalUnsignedBin} (0₁₀)`;
  } else if (!isNegative) {
    finalUnsignedBin = finalSignedBits;
    carryRuleTitle = `Step 4: Sign Bit is 0 (Positive Result)`;
    carryRuleDesc =
      method === 'ones' && hasCarry
        ? 'End-around carry (+ 1) applied. Since the sign bit (MSB) is 0, the result is positive.'
        : hasCarry
          ? 'Discard the overflow carry bit. Since the sign bit (MSB) is 0, the result is positive.'
          : 'No carry generated and the sign bit (MSB) is 0, so the result is positive.';
    carryRuleExpr =
      method === 'ones' && hasCarry
        ? `${lowerBits} + 1 = ${finalUnsignedBin}`
        : `${finalUnsignedBin}`;
  } else {
    const invSum = invertBits(finalSignedBits);
    if (method === 'ones') {
      finalUnsignedBin = invSum;
    } else {
      finalUnsignedBin = bigIntToString(stringToBigInt(invSum, 2) + 1n, 2)
        .slice(-bitLength)
        .padStart(bitLength, '0');
    }
    carryRuleTitle = 'Step 4: Sign Bit is 1 (Negative Result)';
    carryRuleDesc =
      (method === 'ones' && hasCarry
        ? 'End-around carry (+ 1) applied. '
        : hasCarry
          ? 'Discard the overflow carry bit. '
          : '') +
      `Since the sign bit (MSB) is 1, the result is negative. Take the ${method === 'ones' ? "1's" : "2's"} complement of ${finalSignedBits} to obtain the magnitude and prepend (−).`;
    carryRuleExpr = `${method === 'ones' ? "1's" : "2's"}(${finalSignedBits}) = ${finalUnsignedBin} → -${finalUnsignedBin}`;
  }

  const finalDecMag = stringToBigInt(finalUnsignedBin, 2);
  const finalDecimal =
    isNegative && finalDecMag > 0n
      ? `-${finalDecMag.toString()}`
      : finalDecMag.toString();
  const finalBinary =
    isNegative && finalDecMag > 0n
      ? `-${finalUnsignedBin}`
      : finalUnsignedBin;

  const opSymbol = isSub ? '−' : '+';
  const paddedRawSum = hasCarry ? `1 ${lowerBits}` : lowerBits;
  const step2Title = isSub
    ? `Step 2: Negate B as −B (${method === 'ones' ? "1's" : "2's"} Complement)`
    : `Step 2: Prepare B for Addition (A + B)`;

  const step2Desc = isSub
    ? `Subtraction A − B is computed as A + (−B) using ${method === 'ones' ? "1's" : "2's"} complement.`
    : `Addition A + B directly adds the ${bitLength}-bit signed binary representations of A and B.`;

  return {
    valid: true,
    method,
    methodName: method === 'ones' ? "1's Complement" : "2's Complement",
    operation,
    operatorSymbol: opSymbol,
    systemA: sysA,
    systemB: sysB,
    inputA: valA.normalized,
    inputB: valB.normalized,
    decimalA: decA.toString(),
    decimalB: decB.toString(),
    bitLength,
    binA,
    binB,
    effectiveBinB,
    rawSumBin: paddedRawSum,
    lowerBits,
    finalSignedBits,
    hasCarry,
    carryBit,
    hasOverflow,
    signBit: signSum,
    finalUnsignedBin,
    finalBinary,
    finalDecimal,
    isNegative,
    steps: {
      title: `${method === 'ones' ? "1's" : "2's"} Complement ${isSub ? 'Subtraction' : 'Addition'} Steps`,
      summary: `${decA.toString()} ${opSymbol} ${decB.toString()} = ${finalDecimal}`,
      conversion: {
        title: `Step 1: ${bitLength}-Bit Signed ${method === 'ones' ? "1's" : "2's"} Complement Representation`,
        exprA: `A = ${valA.normalized}${sysA.radixSubscript} (${decA.toString()}₁₀) → ${binA}₂`,
        exprB: `B = ${valB.normalized}${sysB.radixSubscript} (${decB.toString()}₁₀) → ${binB}₂`,
      },
      complement: {
        title: step2Title,
        description: step2Desc,
        finalExpr: isSub
          ? `−B (${(-decB).toString()}₁₀) = ${effectiveBinB}₂`
          : `B (${decB.toString()}₁₀) = ${effectiveBinB}₂`,
      },
      addition: {
        title: `Step 3: Signed Binary Addition (${isSub ? 'A + (−B)' : 'A + B'})`,
        expression: `${binA} + ${effectiveBinB} = ${paddedRawSum}`,
        carryLabel: `Carry: ${carryBit} · Sign Bit (MSB): ${signSum} · Overflow: ${hasOverflow ? 'Yes' : 'No'}`,
      },
      carryRule: {
        title: carryRuleTitle,
        description: carryRuleDesc,
        expression: carryRuleExpr,
      },
    },
  };
}

export function performComplementSubtraction(
  rawA,
  rawB,
  baseA,
  baseB,
  method = 'twos'
) {
  return performComplementOperation(rawA, rawB, baseA, baseB, method, 'sub');
}
