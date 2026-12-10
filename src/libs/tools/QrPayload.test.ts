import { describe, expect, it } from 'vitest';
import { buildQrPayload } from './QrPayload';

describe(buildQrPayload, () => {
  it('returns the URL as is', () => {
    expect(buildQrPayload('url', { url: ' https://example.com ' })).toBe('https://example.com');
  });

  it('builds a mailto link with encoded subject and body', () => {
    expect(
      buildQrPayload('email', { email: 'a@b.co', subject: 'Hi there', body: 'Line & more' }),
    ).toBe('mailto:a@b.co?subject=Hi%20there&body=Line%20%26%20more');
  });

  it('builds tel and SMSTO payloads', () => {
    expect(buildQrPayload('phone', { phone: '+84901234567' })).toBe('tel:+84901234567');
    expect(buildQrPayload('sms', { phone: '123', message: 'Hello' })).toBe('SMSTO:123:Hello');
  });

  it('escapes special characters in WiFi credentials', () => {
    expect(
      buildQrPayload('wifi', {
        ssid: 'My;Net',
        password: 'p:a"ss',
        encryption: 'WPA',
        hidden: 'true',
      }),
    ).toBe(String.raw`WIFI:T:WPA;S:My\;Net;P:p\:a\"ss;H:true;;`);
  });

  it('omits the password for open WiFi networks', () => {
    expect(
      buildQrPayload('wifi', { ssid: 'Cafe', password: 'ignored', encryption: 'nopass' }),
    ).toBe('WIFI:T:nopass;S:Cafe;;');
  });

  it('builds a vCard with only the filled fields', () => {
    expect(buildQrPayload('vcard', { firstName: 'Duc', lastName: 'Nguyen', phone: '123' })).toBe(
      'BEGIN:VCARD\nVERSION:3.0\nN:Nguyen;Duc;;;\nFN:Duc Nguyen\nTEL:123\nEND:VCARD',
    );
  });

  it('builds a geo URI', () => {
    expect(buildQrPayload('location', { latitude: '10.77', longitude: '106.7' })).toBe(
      'geo:10.77,106.7',
    );
  });

  it('builds a calendar event from local date-times', () => {
    expect(
      buildQrPayload('event', {
        title: 'Team sync, weekly',
        start: '2026-12-10T14:30',
        end: '2026-12-10T15:00',
      }),
    ).toBe(
      [
        'BEGIN:VEVENT',
        String.raw`SUMMARY:Team sync\, weekly`,
        'DTSTART:20261210T143000',
        'DTEND:20261210T150000',
        'END:VEVENT',
      ].join('\n'),
    );
  });

  it('returns an empty payload when required fields are missing', () => {
    expect(buildQrPayload('email', { subject: 'x' })).toBe('');
    expect(buildQrPayload('wifi', {})).toBe('');
    expect(buildQrPayload('event', { title: 'No date' })).toBe('');
  });
});
