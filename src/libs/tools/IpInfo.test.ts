import { describe, expect, it } from 'vitest';
import { ipInfoSchema, toFlagEmoji } from './IpInfo';

describe('IP info', () => {
  describe(toFlagEmoji, () => {
    it('converts a country code to a flag', () => {
      expect(toFlagEmoji('vn')).toBe('🇻🇳');
    });

    it('returns an empty string for an invalid code', () => {
      expect(toFlagEmoji('VNM')).toBe('');
    });
  });

  describe('Response schema', () => {
    it('accepts a private address without location', () => {
      expect(
        ipInfoSchema.safeParse({ ip: '::1', version: 6, isPrivate: true, geo: null }).success,
      ).toBeTruthy();
    });

    it('rejects an unknown IP version', () => {
      expect(
        ipInfoSchema.safeParse({ ip: '1.1.1.1', version: 5, isPrivate: false, geo: null }).success,
      ).toBeFalsy();
    });
  });
});
