import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import * as z from 'zod';
import { Env } from '@/libs/Env';
import { logger } from '@/libs/Logger';
import { getClientIp, isPrivateIp, isValidIp } from '@/libs/tools/ClientIp';
import type { IpInfo } from '@/libs/tools/IpInfo';

const geoResponseSchema = z.object({
  success: z.boolean(),
  message: z.string().optional(),
  country: z.string().optional(),
  country_code: z.string().optional(),
  region: z.string().optional(),
  city: z.string().optional(),
  postal: z.string().optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  connection: z
    .object({
      asn: z.number().optional(),
      org: z.string().optional(),
      isp: z.string().optional(),
    })
    .optional(),
  timezone: z.object({ id: z.string().optional() }).optional(),
});

const NO_STORE = { 'Cache-Control': 'no-store' };

const lookupGeo = async (ip: string) => {
  const response = await fetch(`${Env.IP_GEO_API_URL}/${encodeURIComponent(ip)}`, {
    signal: AbortSignal.timeout(Env.IP_GEO_API_TIMEOUT_MS),
    cache: 'no-store',
  });
  const parsed = geoResponseSchema.safeParse(await response.json());

  if (!parsed.success || !parsed.data.success) {
    logger.warn('IP geo lookup returned an unexpected response', { ip });

    return null;
  }

  const { data } = parsed;

  return {
    country: data.country,
    countryCode: data.country_code,
    region: data.region,
    city: data.city,
    postal: data.postal,
    latitude: data.latitude,
    longitude: data.longitude,
    timezone: data.timezone?.id,
    isp: data.connection?.isp,
    org: data.connection?.org,
    asn: data.connection?.asn,
  };
};

export const GET = async (request: NextRequest) => {
  const rawIp = request.nextUrl.searchParams.get('ip')?.trim();
  const requestedIp = rawIp === '' ? undefined : rawIp;

  if (requestedIp && !isValidIp(requestedIp)) {
    return NextResponse.json({ error: 'invalid_ip' }, { status: 400, headers: NO_STORE });
  }

  const ip = requestedIp ?? getClientIp(request.headers);

  if (!ip) {
    return NextResponse.json({ ip: null, isPrivate: true, geo: null } satisfies IpInfo, {
      headers: NO_STORE,
    });
  }

  const version: 4 | 6 = ip.includes(':') ? 6 : 4;

  if (isPrivateIp(ip)) {
    return NextResponse.json({ ip, version, isPrivate: true, geo: null } satisfies IpInfo, {
      headers: NO_STORE,
    });
  }

  const geo = await lookupGeo(ip).catch((error: unknown) => {
    logger.warn('IP geo lookup failed', { ip, error: String(error) });

    return null;
  });

  return NextResponse.json({ ip, version, isPrivate: false, geo } satisfies IpInfo, {
    headers: NO_STORE,
  });
};
