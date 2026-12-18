export const NUMBER_SYSTEMS = {
  binary: {
    id: 'binary',
    name: 'Binary',
    shortName: 'BIN',
    radix: 2,
    radixSubscript: '₂',
    prefix: '0b',
    allowedDigits: '0–1, .',
    pattern: /^[01]+$/,
    placeholder: 'e.g. 11001 or 101.101',
    description: 'Base-2 system using digits 0 and 1',
  },
  ternary: {
    id: 'ternary',
    name: 'Ternary',
    shortName: 'TER',
    radix: 3,
    radixSubscript: '₃',
    prefix: '',
    allowedDigits: '0–2, .',
    pattern: /^[0-2]+$/,
    placeholder: 'e.g. 210 or 12.1',
    description: 'Base-3 system using digits 0 through 2',
  },
  quaternary: {
    id: 'quaternary',
    name: 'Quaternary',
    shortName: 'QUA',
    radix: 4,
    radixSubscript: '₄',
    prefix: '',
    allowedDigits: '0–3, .',
    pattern: /^[0-3]+$/,
    placeholder: 'e.g. 321 or 12.2',
    description: 'Base-4 system using digits 0 through 3',
  },
  quinary: {
    id: 'quinary',
    name: 'Quinary',
    shortName: 'QUI',
    radix: 5,
    radixSubscript: '₅',
    prefix: '',
    allowedDigits: '0–4, .',
    pattern: /^[0-4]+$/,
    placeholder: 'e.g. 432 or 23.1',
    description: 'Base-5 system using digits 0 through 4',
  },
  senary: {
    id: 'senary',
    name: 'Senary',
    shortName: 'SEN',
    radix: 6,
    radixSubscript: '₆',
    prefix: '',
    allowedDigits: '0–5, .',
    pattern: /^[0-5]+$/,
    placeholder: 'e.g. 543 or 14.3',
    description: 'Base-6 system using digits 0 through 5',
  },
  septenary: {
    id: 'septenary',
    name: 'Septenary',
    shortName: 'SEP',
    radix: 7,
    radixSubscript: '₇',
    prefix: '',
    allowedDigits: '0–6, .',
    pattern: /^[0-6]+$/,
    placeholder: 'e.g. 654 or 25.3',
    description: 'Base-7 system using digits 0 through 6',
  },
  octal: {
    id: 'octal',
    name: 'Octal',
    shortName: 'OCT',
    radix: 8,
    radixSubscript: '₈',
    prefix: '0o',
    allowedDigits: '0–7, .',
    pattern: /^[0-7]+$/,
    placeholder: 'e.g. 377 or 12.4',
    description: 'Base-8 system using digits 0 through 7',
  },
  nonary: {
    id: 'nonary',
    name: 'Nonary',
    shortName: 'NON',
    radix: 9,
    radixSubscript: '₉',
    prefix: '',
    allowedDigits: '0–8, .',
    pattern: /^[0-8]+$/,
    placeholder: 'e.g. 876 or 15.4',
    description: 'Base-9 system using digits 0 through 8',
  },
  decimal: {
    id: 'decimal',
    name: 'Decimal',
    shortName: 'DEC',
    radix: 10,
    radixSubscript: '₁₀',
    prefix: '',
    allowedDigits: '0–9, .',
    pattern: /^[0-9]+$/,
    placeholder: 'e.g. 255 or 10.625',
    description: 'Base-10 system using digits 0 through 9',
  },
  hexadecimal: {
    id: 'hexadecimal',
    name: 'Hexadecimal',
    shortName: 'HEX',
    radix: 16,
    radixSubscript: '₁₆',
    prefix: '0x',
    allowedDigits: '0–9, A–F, .',
    pattern: /^[0-9a-fA-F]+$/,
    placeholder: 'e.g. FF or A.8',
    description: 'Base-16 system using 0–9 and A–F',
  },
  base32: {
    id: 'base32',
    name: 'Base 32',
    shortName: 'B32',
    radix: 32,
    radixSubscript: '₃₂',
    prefix: '',
    allowedDigits: '0–9, A–V, .',
    pattern: /^[0-9a-vA-V]+$/,
    placeholder: 'e.g. 7V or A.G',
    description: 'Base-32 system using 0–9 and A–V',
  },
  base36: {
    id: 'base36',
    name: 'Base 36',
    shortName: 'B36',
    radix: 36,
    radixSubscript: '₃₆',
    prefix: '',
    allowedDigits: '0–9, A–Z, .',
    pattern: /^[0-9a-zA-Z]+$/,
    placeholder: 'e.g. 73 or A.I',
    description: 'Base-36 system using 0–9 and A–Z',
  },
};

export const NUMBER_SYSTEM_LIST = [
  NUMBER_SYSTEMS.decimal,
  NUMBER_SYSTEMS.binary,
  NUMBER_SYSTEMS.octal,
  NUMBER_SYSTEMS.hexadecimal,
];

export const CUSTOM_BASE_LIST = [
  NUMBER_SYSTEMS.binary,
  NUMBER_SYSTEMS.ternary,
  NUMBER_SYSTEMS.quaternary,
  NUMBER_SYSTEMS.quinary,
  NUMBER_SYSTEMS.senary,
  NUMBER_SYSTEMS.septenary,
  NUMBER_SYSTEMS.octal,
  NUMBER_SYSTEMS.nonary,
  NUMBER_SYSTEMS.decimal,
  NUMBER_SYSTEMS.base32,
  NUMBER_SYSTEMS.base36,
];

export function stripLeadingZeros(value) {
  const stripped = value.replace(/^0+/, '');
  return stripped.length === 0 ? '0' : stripped;
}

export function stripTrailingZeros(value) {
  return value.replace(/0+$/, '');
}

export function validateInput(rawInput, sourceBase) {
  const system = NUMBER_SYSTEMS[sourceBase];
  if (!system) {
    return {
      valid: false,
      error: `Unsupported source number system: "${sourceBase}".`,
    };
  }

  if (typeof rawInput !== 'string') {
    return {
      valid: false,
      error: 'Input must be a text string.',
    };
  }

  const trimmed = rawInput.trim();
  if (trimmed.length === 0) {
    return {
      valid: false,
      error: 'Please enter a number to convert.',
    };
  }

  if (trimmed.startsWith('-')) {
    return {
      valid: false,
      error: 'Negative numbers are not supported. Enter a non-negative number.',
    };
  }

  if (trimmed.startsWith('+')) {
    return {
      valid: false,
      error: 'Please omit the "+" sign and enter digits only.',
    };
  }

  const dotCount = (trimmed.match(/\./g) || []).length;
  if (dotCount > 1) {
    return {
      valid: false,
      error: 'Invalid format: only one radix point (.) is allowed.',
    };
  }

  const canonical = system.radix > 10 ? trimmed.toUpperCase() : trimmed;
  const parts = canonical.split('.');
  const rawInt = parts[0] === '' ? '0' : parts[0];
  const rawFrac = parts.length === 2 ? parts[1] : '';

  if (canonical === '.') {
    return {
      valid: false,
      error: 'Please enter digits around the radix point.',
    };
  }

  const combinedDigits = rawInt + rawFrac;
  if (!system.pattern.test(combinedDigits)) {
    const invalidChars = Array.from(
      new Set(
        combinedDigits
          .split('')
          .filter((ch) => !system.pattern.test(ch))
      )
    );
    return {
      valid: false,
      error: `Invalid digit${invalidChars.length > 1 ? 's' : ''} (${invalidChars.join(', ')}) for ${system.name}. Allowed digits: ${system.allowedDigits}.`,
    };
  }

  const integerPart = stripLeadingZeros(rawInt);
  const fractionPart = stripTrailingZeros(rawFrac);
  const normalized = fractionPart.length > 0 ? `${integerPart}.${fractionPart}` : integerPart;

  return {
    valid: true,
    cleaned: canonical,
    normalized,
    integerPart,
    fractionPart,
    hasFraction: fractionPart.length > 0,
    system,
  };
}
