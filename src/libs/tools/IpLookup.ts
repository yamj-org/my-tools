import type { IpInfo } from './IpInfo';
import { ipInfoSchema } from './IpInfo';

export type IpLookupResult =
  | { status: 'ok'; info: IpInfo }
  | { status: 'invalid' }
  | { status: 'error' };

const PUBLIC_IP_URLS = {
  4: 'https://api.ipify.org?format=json',
  6: 'https://api6.ipify.org?format=json',
};

const lookupCache = new Map<string, Promise<IpLookupResult>>();
const publicIpCache = new Map<4 | 6, Promise<string | null>>();

const loadIpInfo = async (ip: string): Promise<IpLookupResult> => {
  try {
    const query = ip === '' ? '' : `?ip=${encodeURIComponent(ip)}`;
    const response = await fetch(`/api/ip${query}`, { cache: 'no-store' });

    if (response.status === 400) {
      return { status: 'invalid' };
    }

    const parsed = ipInfoSchema.safeParse(await response.json());

    return parsed.success ? { status: 'ok', info: parsed.data } : { status: 'error' };
  } catch {
    // Network failures are shown as an error state, not thrown to the page.
    return { status: 'error' };
  }
};

const loadPublicIp = async (version: 4 | 6) => {
  try {
    const response = await fetch(PUBLIC_IP_URLS[version], { cache: 'no-store' });
    const data: unknown = await response.json();

    return typeof data === 'object' && data !== null && 'ip' in data && typeof data.ip === 'string'
      ? data.ip
      : null;
  } catch {
    // No connectivity for this IP version, or the request was blocked.
    return null;
  }
};

/**
 * Looks up an IP through `/api/ip`, caching the promise so it can be read with `use()`.
 * Not async on purpose: `use()` needs the same promise on every call.
 * @param ip The IP to look up, or an empty string for the visitor's own IP.
 * @returns The cached lookup promise.
 */
// oxlint-disable-next-line typescript/promise-function-async
export const getIpInfo = (ip: string) => {
  const cached = lookupCache.get(ip) ?? loadIpInfo(ip);

  lookupCache.set(ip, cached);

  return cached;
};

/**
 * Asks ipify for the visitor's public address of one IP version, caching the promise.
 * Not async on purpose: `use()` needs the same promise on every call.
 * @param version The IP version to detect.
 * @returns The cached promise of the address, or null when the version is unavailable.
 */
// oxlint-disable-next-line typescript/promise-function-async
export const getPublicIp = (version: 4 | 6) => {
  const cached = publicIpCache.get(version) ?? loadPublicIp(version);

  publicIpCache.set(version, cached);

  return cached;
};

/** Forgets cached lookups so the next read fetches fresh data. */
export const clearIpCache = () => {
  lookupCache.clear();
  publicIpCache.clear();
};
