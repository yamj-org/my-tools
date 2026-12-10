import { describe, expect, it } from 'vitest';
import { getClientIp, isPrivateIp, isValidIp, normalizeIp } from './ClientIp';

describe('Client IP', () => {
  describe(normalizeIp, () => {
    it('strips the port from an IPv4 address', () => {
      expect(normalizeIp('203.0.113.7:51234')).toBe('203.0.113.7');
    });

    it('strips brackets and port from an IPv6 address', () => {
      expect(normalizeIp('[2001:db8::1]:443')).toBe('2001:db8::1');
    });

    it('unwraps an IPv4-mapped IPv6 address', () => {
      expect(normalizeIp('::ffff:198.51.100.4')).toBe('198.51.100.4');
    });

    it('rejects a value that is not an IP', () => {
      expect(normalizeIp('unknown')).toBeUndefined();
    });
  });

  describe(getClientIp, () => {
    it('takes the first address from x-forwarded-for', () => {
      const headers = new Headers({ 'x-forwarded-for': '203.0.113.7, 10.0.0.1' });

      expect(getClientIp(headers)).toBe('203.0.113.7');
    });

    it('prefers cf-connecting-ip over x-forwarded-for', () => {
      const headers = new Headers({
        'cf-connecting-ip': '198.51.100.4',
        'x-forwarded-for': '203.0.113.7',
      });

      expect(getClientIp(headers)).toBe('198.51.100.4');
    });

    it('returns undefined without IP headers', () => {
      expect(getClientIp(new Headers())).toBeUndefined();
    });
  });

  describe(isPrivateIp, () => {
    it.each(['127.0.0.1', '10.1.2.3', '172.20.0.1', '192.168.1.1', '::1', 'fd00::1', 'fe80::1'])(
      'flags %s as private',
      (ip) => {
        expect(isPrivateIp(ip)).toBeTruthy();
      },
    );

    it.each(['8.8.8.8', '172.32.0.1', '2001:4860:4860::8888'])('flags %s as public', (ip) => {
      expect(isPrivateIp(ip)).toBeFalsy();
    });
  });

  describe(isValidIp, () => {
    it('accepts IPv4 and IPv6 addresses', () => {
      expect(isValidIp('8.8.8.8')).toBeTruthy();
      expect(isValidIp('2001:db8::1')).toBeTruthy();
    });

    it('rejects hostnames', () => {
      expect(isValidIp('example.com')).toBeFalsy();
    });
  });
});
