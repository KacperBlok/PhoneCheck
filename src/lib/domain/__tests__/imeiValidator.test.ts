import { describe, expect, it } from 'vitest';
import {
  computeLuhnCheckDigit,
  formatImeiDisplay,
  validateIdentifier,
  validateLuhn,
} from '../imeiValidator';
import { lookupTac } from '../tacDatabase';

describe('imeiValidator', () => {
  it('validates known Luhn-valid demo IMEIs', () => {
    expect(validateLuhn('356789012345672')).toBe(true);
    expect(validateLuhn('353912098765430')).toBe(true);
    expect(validateLuhn('358821044556675')).toBe(true);
    expect(validateLuhn('354490112233445')).toBe(true);
  });

  it('rejects IMEIs with invalid check digit and suggests expected digit', () => {
    const res = validateIdentifier('356789012345679');
    expect(res.isValid).toBe(false);
    expect(res.luhnValid).toBe(false);
    expect(res.expectedCheckDigit).toBe(2);
    expect(res.hint).toContain('2');
  });

  it('computes Luhn check digit for 14-digit prefix', () => {
    expect(computeLuhnCheckDigit('35678901234567')).toBe(2);
  });

  it('recognizes alphanumeric Serial Numbers', () => {
    const res = validateIdentifier('G6TZK123Q6N9');
    expect(res.isValid).toBe(true);
    expect(res.type).toBe('serial');
    expect(res.luhnValid).toBeNull();
  });

  it('formats 15-digit IMEI cleanly', () => {
    expect(formatImeiDisplay('356789012345672')).toBe('35 678901 234567 2');
  });

  it('resolves known TAC locally and provides RBI fallback for unknown TAC', () => {
    const known = lookupTac('35613758');
    expect(known?.matchedExact).toBe(true);
    expect(known?.brand).toBe('Apple');
    expect(known?.model).toBe('iPhone 13');

    const unknown = lookupTac('86999999');
    expect(unknown?.matchedExact).toBe(false);
    expect(unknown?.reportingBody).toContain('TAF');
  });
});
