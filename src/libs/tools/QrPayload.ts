export const QR_TYPES = [
  'url',
  'text',
  'email',
  'phone',
  'sms',
  'wifi',
  'vcard',
  'location',
  'event',
] as const;

export type QrType = (typeof QR_TYPES)[number];

export type QrFields = Partial<Record<QrFieldName, string>>;

export type QrFieldName =
  | 'url'
  | 'text'
  | 'email'
  | 'subject'
  | 'body'
  | 'phone'
  | 'message'
  | 'ssid'
  | 'password'
  | 'encryption'
  | 'hidden'
  | 'firstName'
  | 'lastName'
  | 'organization'
  | 'website'
  | 'latitude'
  | 'longitude'
  | 'title'
  | 'location'
  | 'start'
  | 'end';

/** Form fields shown for each QR type, in display order. */
export const QR_TYPE_FIELDS: Record<QrType, readonly QrFieldName[]> = {
  url: ['url'],
  text: ['text'],
  email: ['email', 'subject', 'body'],
  phone: ['phone'],
  sms: ['phone', 'message'],
  wifi: ['ssid', 'password', 'encryption', 'hidden'],
  vcard: ['firstName', 'lastName', 'phone', 'email', 'organization', 'website'],
  location: ['latitude', 'longitude'],
  event: ['title', 'location', 'start', 'end'],
};

// Escapes the characters that have a meaning in the WIFI: payload syntax.
const escapeWifi = (value: string) => value.replaceAll(/[\\;,:"]/gu, (char) => `\\${char}`);

// Escapes the characters that have a meaning in vCard and iCalendar text values.
const escapeText = (value: string) =>
  value.replaceAll(/[\\;,]/gu, (char) => `\\${char}`).replaceAll(/\r?\n/gu, '\\n');

// Converts a `datetime-local` value such as `2026-12-10T14:30` to `20261210T143000`.
const toICalDate = (value: string) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/u.exec(value);

  return match ? `${match.slice(1, 4).join('')}T${match[4]}${match[5]}00` : '';
};

const joinLines = (lines: (string | false)[]) => lines.filter((line) => line !== false).join('\n');

type FieldReader = (name: QrFieldName) => string;

const buildEmail = (get: FieldReader) => {
  if (get('email') === '') {
    return '';
  }

  const params = new URLSearchParams();

  if (get('subject') !== '') {
    params.set('subject', get('subject'));
  }

  if (get('body') !== '') {
    params.set('body', get('body'));
  }

  const query = params.toString().replaceAll('+', '%20');

  return `mailto:${get('email')}${query === '' ? '' : `?${query}`}`;
};

const buildWifi = (get: FieldReader) => {
  if (get('ssid') === '') {
    return '';
  }

  const encryption = get('encryption') === '' ? 'WPA' : get('encryption');
  const password = encryption === 'nopass' ? '' : `P:${escapeWifi(get('password'))};`;
  const hidden = get('hidden') === 'true' ? 'H:true;' : '';

  return `WIFI:T:${encryption};S:${escapeWifi(get('ssid'))};${password}${hidden};`;
};

const buildVCard = (get: FieldReader) => {
  const fullName = `${get('firstName')} ${get('lastName')}`.trim();

  if (fullName === '') {
    return '';
  }

  return joinLines([
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${escapeText(get('lastName'))};${escapeText(get('firstName'))};;;`,
    `FN:${escapeText(fullName)}`,
    get('organization') !== '' && `ORG:${escapeText(get('organization'))}`,
    get('phone') !== '' && `TEL:${get('phone')}`,
    get('email') !== '' && `EMAIL:${get('email')}`,
    get('website') !== '' && `URL:${get('website')}`,
    'END:VCARD',
  ]);
};

const buildEvent = (get: FieldReader) => {
  const start = toICalDate(get('start'));

  if (get('title') === '' || start === '') {
    return '';
  }

  const end = toICalDate(get('end'));

  return joinLines([
    'BEGIN:VEVENT',
    `SUMMARY:${escapeText(get('title'))}`,
    get('location') !== '' && `LOCATION:${escapeText(get('location'))}`,
    `DTSTART:${start}`,
    end !== '' && `DTEND:${end}`,
    'END:VEVENT',
  ]);
};

const BUILDERS: Record<QrType, (get: FieldReader, fields: QrFields) => string> = {
  url: (get) => get('url'),
  // Free text keeps its surrounding whitespace.
  text: (_get, fields) => fields.text ?? '',
  email: buildEmail,
  phone: (get) => (get('phone') === '' ? '' : `tel:${get('phone')}`),
  sms: (get) => (get('phone') === '' ? '' : `SMSTO:${get('phone')}:${get('message')}`),
  wifi: buildWifi,
  vcard: buildVCard,
  location: (get) =>
    get('latitude') === '' || get('longitude') === ''
      ? ''
      : `geo:${get('latitude')},${get('longitude')}`,
  event: buildEvent,
};

/**
 * Builds the text encoded in the QR code for a data type.
 * @param type The kind of data to encode.
 * @param fields The form values; missing fields count as empty.
 * @returns The payload, or an empty string when the required fields are empty.
 */
export const buildQrPayload = (type: QrType, fields: QrFields) =>
  BUILDERS[type]((name) => fields[name]?.trim() ?? '', fields);
