import type { IdentifierValidationResult } from './types';

/**
 * Strips whitespace, hyphens, slashes and upper-cases alphanumeric characters.
 */
export function normalizeIdentifier(raw: string): string {
  return raw.replace(/[\s\-_./]/g, '').toUpperCase();
}

/**
 * Computes the Luhn check digit (15th digit) for a 14-digit IMEI prefix.
 */
export function computeLuhnCheckDigit(first14Digits: string): number {
  if (!/^\d{14}$/.test(first14Digits)) {
    throw new Error('Expected exactly 14 numeric digits to compute Luhn check digit.');
  }

  let sum = 0;
  for (let i = 0; i < 14; i++) {
    let digit = Number(first14Digits[i]);
    // Double every second digit (1-indexed even positions: indices 1, 3, 5, ..., 13)
    if (i % 2 === 1) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
  }

  return (10 - (sum % 10)) % 10;
}

/**
 * Validates a 15-digit IMEI string using the Luhn algorithm.
 */
export function validateLuhn(imei15: string): boolean {
  if (!/^\d{15}$/.test(imei15)) return false;
  const expected = computeLuhnCheckDigit(imei15.slice(0, 14));
  return Number(imei15[14]) === expected;
}

/**
 * Formats a 15-digit IMEI for readable monospace display: XX XXXXXX XXXXXX X
 */
export function formatImeiDisplay(normalized: string): string {
  if (/^\d{15}$/.test(normalized)) {
    return `${normalized.slice(0, 2)} ${normalized.slice(2, 8)} ${normalized.slice(8, 14)} ${normalized.slice(14)}`;
  }
  return normalized;
}

/**
 * Detects whether the input is a valid IMEI (15 digits, Luhn-verified)
 * or a valid manufacturer Serial Number (8–14 alphanumeric characters),
 * and provides actionable hints for incomplete/invalid inputs.
 */
export function validateIdentifier(raw: string): IdentifierValidationResult {
  const normalized = normalizeIdentifier(raw);

  if (!normalized) {
    return {
      raw,
      normalized,
      type: 'invalid',
      isValid: false,
      luhnValid: null,
      tac: null,
      expectedCheckDigit: null,
      hint: 'Wpisz 15-cyfrowy numer IMEI (*#06#) lub numer seryjny urządzenia (8–14 znaków).',
    };
  }

  // Purely numeric input -> treat as IMEI candidate
  if (/^\d+$/.test(normalized)) {
    if (normalized.length === 15) {
      const expected = computeLuhnCheckDigit(normalized.slice(0, 14));
      const luhnValid = Number(normalized[14]) === expected;
      return {
        raw,
        normalized,
        type: luhnValid ? 'imei' : 'invalid',
        isValid: luhnValid,
        luhnValid,
        tac: normalized.slice(0, 8),
        expectedCheckDigit: expected,
        hint: luhnValid
          ? `Poprawny IMEI (Luhn OK, TAC: ${normalized.slice(0, 8)}).`
          : `Błędna suma kontrolna Luhn (dla prefiksu ${normalized.slice(0, 14)} oczekiwana ostatnia cyfra to ${expected}).`,
      };
    }

    if (normalized.length === 14) {
      const expected = computeLuhnCheckDigit(normalized);
      return {
        raw,
        normalized,
        type: 'invalid',
        isValid: false,
        luhnValid: false,
        tac: normalized.slice(0, 8),
        expectedCheckDigit: expected,
        hint: `Wpisano 14 cyfr. Brakuje cyfry kontrolnej Luhn (sugerowana: ${expected}).`,
      };
    }

    if (normalized.length === 16) {
      return {
        raw,
        normalized,
        type: 'invalid',
        isValid: false,
        luhnValid: false,
        tac: normalized.slice(0, 8),
        expectedCheckDigit: null,
        hint: 'Wpisano 16 cyfr (prawdopodobnie IMEISV). Podaj pierwsze 15 cyfr IMEI lub użyj *#06#.',
      };
    }

    return {
      raw,
      normalized,
      type: 'invalid',
      isValid: false,
      luhnValid: false,
      tac: normalized.length >= 8 ? normalized.slice(0, 8) : null,
      expectedCheckDigit: null,
      hint: `Numer IMEI wymaga dokładnie 15 cyfr (obecnie: ${normalized.length}).`,
    };
  }

  // Alphanumeric Serial Number (Apple SN is typically 10-12 chars, Android 8-14)
  if (/^[A-Z0-9]{8,14}$/.test(normalized) && /[A-Z]/.test(normalized)) {
    return {
      raw,
      normalized,
      type: 'serial',
      isValid: true,
      luhnValid: null,
      tac: null,
      expectedCheckDigit: null,
      hint: `Rozpoznano numer seryjny (${normalized.length} znaków). Do pełnej weryfikacji blokad operatora zalecany jest IMEI.`,
    };
  }

  return {
    raw,
    normalized,
    type: 'invalid',
    isValid: false,
    luhnValid: null,
    tac: null,
    expectedCheckDigit: null,
    hint: 'Nieprawidłowy format. Użyj 15 cyfr IMEI lub 8–14 znaków alfanumerycznych numeru seryjnego.',
  };
}
