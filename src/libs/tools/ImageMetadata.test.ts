import { crc32 } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { inspectImageMetadata, stripImageMetadata } from './ImageMetadata';

const text = (value: string) => new TextEncoder().encode(value);
const tiff = [
  0x49, 0x49, 42, 0, 8, 0, 0, 0, 3, 0, 0x12, 1, 3, 0, 1, 0, 0, 0, 6, 0, 0, 0, 0x10, 1, 2, 0, 4, 0,
  0, 0, 65, 66, 67, 0, 0x25, 0x88, 4, 0, 1, 0, 0, 0, 50, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
];
const jpegSegment = (marker: number, payload: readonly number[]) => [
  0xff,
  marker,
  0,
  payload.length + 2,
  ...payload,
];
const exifSegment = (data: readonly number[]) => jpegSegment(0xe1, [...text('Exif\0\0'), ...data]);
const jpegStart = [0xff, 0xd8];
const jpegScan = [...jpegSegment(0xda, [1, 1, 0, 0, 63, 0]), 0x10, 0xff, 0, 0x20, 0xff, 0xd0, 0x30];
const jpegEnd = [0xff, 0xd9];
const orientationTiff = (orientation: number) => [
  0x49,
  0x49,
  42,
  0,
  8,
  0,
  0,
  0,
  1,
  0,
  0x12,
  1,
  3,
  0,
  1,
  0,
  0,
  0,
  orientation,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
];
const pngChunk = (name: string, payload: readonly number[]) => {
  const chunk = new Uint8Array(payload.length + 12);
  const view = new DataView(chunk.buffer);
  view.setUint32(0, payload.length);
  chunk.set(text(name), 4);
  chunk.set(payload, 8);
  view.setUint32(payload.length + 8, crc32(chunk.subarray(4, payload.length + 8)));
  return chunk;
};

const riffChunk = (name: string, payload: readonly number[]) => [
  ...text(name),
  payload.length,
  0,
  0,
  0,
  ...payload,
  ...(payload.length % 2 ? [0] : []),
];

const webp = (chunks: number[]) =>
  Uint8Array.of(...text('RIFF'), chunks.length + 4, 0, 0, 0, ...text('WEBP'), ...chunks);

describe('Image metadata', () => {
  it('preserves JPEG orientation and scan bytes while removing GPS and camera tags', () => {
    const start = [...jpegStart, ...jpegSegment(0xe0, [...text('JFIF\0')])];
    const icc = jpegSegment(0xe2, [...text('ICC_PROFILE\0'), 1, 1, 5]);
    const inspection = inspectImageMetadata(
      Uint8Array.of(
        ...start,
        ...exifSegment(tiff),
        ...jpegSegment(0xe1, [...text('http://ns.adobe.com/xap/1.0/\0')]),
        ...jpegSegment(0xe2, [0]),
        ...icc,
        ...jpegSegment(0xed, [1]),
        ...jpegScan,
        ...jpegSegment(0xfe, [2]),
        ...jpegScan,
        ...jpegEnd,
      ),
    );

    expect(inspection.findings).toStrictEqual(
      new Set(['exif', 'gps', 'camera', 'xmp', 'application', 'profile', 'iptc', 'comments']),
    );
    expect(inspection.rotated).toBeTruthy();
    const orientation = exifSegment(orientationTiff(6));
    expect(stripImageMetadata(inspection, true)).toStrictEqual(
      Uint8Array.of(...start, ...orientation, ...icc, ...jpegScan, ...jpegScan, ...jpegEnd),
    );
    const stripped = stripImageMetadata(inspection, false);
    expect(stripped).toStrictEqual(
      Uint8Array.of(...start, ...orientation, ...jpegScan, ...jpegScan, ...jpegEnd),
    );
    expect(inspectImageMetadata(stripped).findings).toStrictEqual(new Set(['exif']));
  });

  it('preserves Adobe APP14 without reporting it', () => {
    const adobe = jpegSegment(0xee, [...text('Adobe'), 0, 100, 0, 0, 0, 0, 2]);
    const clean = [...jpegStart, ...adobe, ...jpegScan, ...jpegEnd];
    const inspection = inspectImageMetadata(Uint8Array.from(clean));

    expect(inspection.findings.size).toBe(0);
    expect(stripImageMetadata(inspection, false)).toStrictEqual(Uint8Array.from(clean));

    const dirty = inspectImageMetadata(
      Uint8Array.of(...jpegStart, ...adobe, ...jpegSegment(0xee, [1]), ...jpegScan, ...jpegEnd),
    );
    expect(dirty.findings).toStrictEqual(new Set(['application']));
    expect(stripImageMetadata(dirty, true)).toStrictEqual(Uint8Array.from(clean));
  });

  it.each([0, 1, 9])('discards JPEG orientation %i', (orientation) => {
    const inspection = inspectImageMetadata(
      Uint8Array.of(
        ...jpegStart,
        ...exifSegment(orientationTiff(orientation)),
        ...jpegScan,
        ...jpegEnd,
      ),
    );

    expect(inspection.rotated).toBeFalsy();
    expect(stripImageMetadata(inspection, true)).toStrictEqual(
      Uint8Array.of(...jpegStart, ...jpegScan, ...jpegEnd),
    );
  });

  it.each([
    { name: 'empty TIFF', data: [] },
    { name: 'out-of-bounds IFD', data: [0x49, 0x49, 42, 0, 255, 255, 255, 255] },
  ])('removes EXIF with $name', ({ data }) => {
    const inspection = inspectImageMetadata(
      Uint8Array.of(...jpegStart, ...exifSegment(data), ...jpegScan, ...jpegEnd),
    );

    expect(inspection.findings).toStrictEqual(new Set(['exif']));
    expect(stripImageMetadata(inspection, true)).toStrictEqual(
      Uint8Array.of(...jpegStart, ...jpegScan, ...jpegEnd),
    );
  });

  it.each([22, 24, 46])('reads complete EXIF entries from a %i-byte TIFF', (length) => {
    const inspection = inspectImageMetadata(
      Uint8Array.of(...jpegStart, ...exifSegment(tiff.slice(0, length)), ...jpegScan, ...jpegEnd),
    );
    const stripped = stripImageMetadata(inspection, true);

    expect(inspection.rotated).toBeTruthy();
    expect(stripped).toStrictEqual(
      Uint8Array.of(...jpegStart, ...exifSegment(orientationTiff(6)), ...jpegScan, ...jpegEnd),
    );
  });

  it('drops bytes after JPEG EOI', () => {
    const jpeg = [...jpegStart, ...jpegScan, ...jpegEnd];
    const inspection = inspectImageMetadata(Uint8Array.of(...jpeg, ...text('private')));

    expect(inspection.findings).toStrictEqual(new Set(['application']));
    expect(stripImageMetadata(inspection, true)).toStrictEqual(Uint8Array.from(jpeg));
  });

  it('preserves PNG image chunks and their CRCs', () => {
    const signature = [137, 80, 78, 71, 13, 10, 26, 10];
    const header = pngChunk('IHDR', [0, 0, 0, 1, 0, 0, 0, 1, 8, 2, 0, 0, 0]);
    const profile = pngChunk('sRGB', [0]);
    const data = pngChunk('IDAT', [120, 156, 99, 96, 96, 96, 0, 0, 0, 4, 0, 1]);
    const end = pngChunk('IEND', []);
    const input = Uint8Array.of(
      ...signature,
      ...header,
      ...profile,
      ...pngChunk('tEXt', [...text('Title\0Photo')]),
      ...pngChunk('eXIf', tiff),
      ...pngChunk('tIME', [7, 234, 1, 1, 0, 0, 0]),
      ...data,
      ...end,
    );
    const inspection = inspectImageMetadata(input);

    expect(inspection.rotated).toBeTruthy();
    expect(inspection.findings).toStrictEqual(
      new Set(['profile', 'text', 'exif', 'gps', 'camera', 'timestamp']),
    );
    expect(stripImageMetadata(inspection, true)).toStrictEqual(
      Uint8Array.of(...signature, ...header, ...profile, ...data, ...end),
    );
    expect(stripImageMetadata(inspection, false)).toStrictEqual(
      Uint8Array.of(...signature, ...header, ...data, ...end),
    );
    input[input.length - 1] = 0;
    expect(() => inspectImageMetadata(input)).toThrow('Invalid or unsupported image');
  });

  it('drops bytes after PNG IEND', () => {
    const input = Uint8Array.of(
      137,
      80,
      78,
      71,
      13,
      10,
      26,
      10,
      ...pngChunk('IHDR', [0, 0, 0, 1, 0, 0, 0, 1, 8, 2, 0, 0, 0]),
      ...pngChunk('IDAT', [120, 156, 99, 96, 96, 96, 0, 0, 0, 4, 0, 1]),
      ...pngChunk('IEND', []),
    );
    const inspection = inspectImageMetadata(Uint8Array.of(...input, ...text('private')));

    expect(inspection.findings).toStrictEqual(new Set(['application']));
    expect(stripImageMetadata(inspection, true)).toStrictEqual(input);
    expect(() => inspectImageMetadata(input.subarray(0, -1))).toThrow(
      'Invalid or unsupported image',
    );
  });

  it('updates WebP feature flags and RIFF size while preserving padded image chunks', () => {
    const extended = (flags: number) => riffChunk('VP8X', [flags, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
    const icc = riffChunk('ICCP', [1]);
    const image = riffChunk('VP8L', [0x2f, 0, 0, 0, 0x10]);
    const input = webp([
      ...extended(0x3c),
      ...icc,
      ...image,
      ...riffChunk('EXIF', tiff),
      ...riffChunk('XMP ', [2]),
    ]);
    const inspection = inspectImageMetadata(input);

    expect(inspection.rotated).toBeTruthy();
    expect(inspection.findings).toStrictEqual(new Set(['profile', 'exif', 'gps', 'camera', 'xmp']));
    expect(stripImageMetadata(inspection, true)).toStrictEqual(
      webp([...extended(0x30), ...icc, ...image]),
    );
    expect(stripImageMetadata(inspection, false)).toStrictEqual(
      webp([...extended(0x10), ...image]),
    );
    expect(() => inspectImageMetadata(input.subarray(0, -2))).toThrow(
      'Invalid or unsupported image',
    );
  });

  it('drops bytes beyond the WebP RIFF size', () => {
    const input = webp(riffChunk('VP8L', [0x2f, 0, 0, 0, 0x10]));
    const inspection = inspectImageMetadata(Uint8Array.of(...input, ...text('private')));

    expect(inspection.findings).toStrictEqual(new Set(['application']));
    expect(stripImageMetadata(inspection, true)).toStrictEqual(input);
  });

  it('restores the final WebP pad byte with either RIFF size', () => {
    const chunk = riffChunk('VP8L', [0x2f, 0, 0, 0, 0x10]);
    const padded = webp(chunk);
    const missingPad = [padded.subarray(0, -1), webp(chunk.slice(0, -1))];

    for (const input of missingPad) {
      expect(stripImageMetadata(inspectImageMetadata(input), true)).toStrictEqual(padded);
    }
  });

  it('rejects unknown bytes and truncated JPEG segments', () => {
    expect(() => inspectImageMetadata(Uint8Array.of(1, 2, 3))).toThrow(
      'Invalid or unsupported image',
    );
    expect(() => inspectImageMetadata(Uint8Array.of(0xff, 0xd8, 0xff, 0xe1, 0, 20))).toThrow(
      'Invalid or unsupported image',
    );
  });
});
