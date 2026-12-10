import * as z from 'zod';

const optionalString = z.string().optional();

/** Shape of the `/api/ip` response. */
export const ipInfoSchema = z.object({
  ip: z.string().nullable(),
  version: z.union([z.literal(4), z.literal(6)]).optional(),
  isPrivate: z.boolean(),
  geo: z
    .object({
      country: optionalString,
      countryCode: optionalString,
      region: optionalString,
      city: optionalString,
      postal: optionalString,
      latitude: z.number().optional(),
      longitude: z.number().optional(),
      timezone: optionalString,
      isp: optionalString,
      org: optionalString,
      asn: z.number().optional(),
    })
    .nullable(),
});

export type IpInfo = z.infer<typeof ipInfoSchema>;

// Regional indicator A is U+1F1E6 and ASCII A is 65.
const REGIONAL_INDICATOR_OFFSET = 0x1_f1_e6 - 65;

/**
 * Converts a two-letter country code to its flag emoji.
 * @param countryCode An ISO 3166-1 alpha-2 code, such as `VN`.
 * @returns The flag emoji, or an empty string for an invalid code.
 */
export const toFlagEmoji = (countryCode: string) => {
  const code = countryCode.toUpperCase();

  if (!/^[A-Z]{2}$/u.test(code)) {
    return '';
  }

  return String.fromCodePoint(
    (code.codePointAt(0) ?? 0) + REGIONAL_INDICATOR_OFFSET,
    (code.codePointAt(1) ?? 0) + REGIONAL_INDICATOR_OFFSET,
  );
};
