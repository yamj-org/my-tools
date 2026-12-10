import * as z from 'zod';

const ipSchema = z.union([z.ipv4(), z.ipv6()]);

const IP_HEADERS = ['cf-connecting-ip', 'x-real-ip', 'x-forwarded-for'] as const;

const PRIVATE_IPV4_PATTERNS = [
  /^10\./u,
  /^127\./u,
  /^169\.254\./u,
  /^172\.(?:1[6-9]|2\d|3[01])\./u,
  /^192\.168\./u,
  /^0\./u,
];

/**
 * Normalizes a raw IP header value: drops ports, brackets and the IPv4-mapped IPv6 prefix.
 * @param raw The raw value, such as `[::1]:3000` or `::ffff:1.2.3.4`.
 * @returns The bare IP address, or undefined when it is not a valid IP.
 */
export const normalizeIp = (raw: string) => {
  let value = raw.trim();

  const bracketed = /^\[([^\]]+)\](?::\d+)?$/u.exec(value)?.at(1);

  if (bracketed) {
    value = bracketed;
  } else if (/^\d{1,3}(?:\.\d{1,3}){3}:\d+$/u.test(value)) {
    value = value.slice(0, value.lastIndexOf(':'));
  }

  value = value.replace(/^::ffff:(?=\d{1,3}(?:\.\d{1,3}){3}$)/iu, '');

  return ipSchema.safeParse(value).success ? value : undefined;
};

/**
 * Reads the client IP from proxy headers, preferring the most specific header.
 * @param headers The incoming request headers.
 * @returns The client IP, or undefined when no header holds a valid IP.
 */
export const getClientIp = (headers: Headers) =>
  IP_HEADERS.map((name) => normalizeIp(headers.get(name)?.split(',').at(0) ?? '')).find(
    (ip) => ip !== undefined,
  );

/**
 * Tells whether an IP is a loopback, private or link-local address that has no public location.
 * @param ip A valid IPv4 or IPv6 address.
 * @returns True for non-routable addresses.
 */
export const isPrivateIp = (ip: string) => {
  if (ip.includes(':')) {
    const lower = ip.toLowerCase();

    return lower === '::1' || lower === '::' || /^f[cd]/u.test(lower) || /^fe[89ab]/u.test(lower);
  }

  return PRIVATE_IPV4_PATTERNS.some((pattern) => pattern.test(ip));
};

/**
 * Validates a user-supplied IP address.
 * @param value The value to check.
 * @returns True when it is a valid IPv4 or IPv6 address.
 */
export const isValidIp = (value: string) => ipSchema.safeParse(value).success;
