import type { ImageFormat } from './ImageConvert';

type Finding =
  | 'exif'
  | 'gps'
  | 'camera'
  | 'xmp'
  | 'iptc'
  | 'comments'
  | 'text'
  | 'timestamp'
  | 'profile'
  | 'application';

type Inspection = {
  format: ImageFormat;
  findings: Set<Finding>;
  rotated: boolean;
  orientation?: number;
  parts: { bytes: Uint8Array<ArrayBuffer>; profile?: true }[];
};

const invalid = () => new Error('Invalid or unsupported image');
const ascii = (bytes: Uint8Array) => String.fromCodePoint(...bytes);
const startsWith = (bytes: Uint8Array, prefix: string) =>
  ascii(bytes.subarray(0, prefix.length)) === prefix;

const inspectExif = (inspection: Inspection, tiff: Uint8Array) => {
  inspection.findings.add('exif');

  if (tiff.length < 8 || (!startsWith(tiff, 'II') && !startsWith(tiff, 'MM'))) {
    return;
  }

  const little = startsWith(tiff, 'II');
  const view = new DataView(tiff.buffer, tiff.byteOffset, tiff.byteLength);
  const offset = view.getUint32(4, little);

  if (view.getUint16(2, little) !== 42 || offset < 8 || offset + 2 > tiff.length) {
    return;
  }

  const count = view.getUint16(offset, little);
  for (let index = 0; index < count; index += 1) {
    const entry = offset + 2 + index * 12;
    if (entry + 12 > tiff.length) {
      break;
    }
    const tag = view.getUint16(entry, little);

    switch (tag) {
      case 0x88_25: {
        inspection.findings.add('gps');
        break;
      }
      case 0x01_10: {
        inspection.findings.add('camera');
        break;
      }
      case 0x01_12: {
        const orientation = view.getUint16(entry + 8, little);
        if (
          orientation >= 2 &&
          orientation <= 8 &&
          view.getUint16(entry + 2, little) === 3 &&
          view.getUint32(entry + 4, little) === 1
        ) {
          inspection.orientation ??= orientation;
          inspection.rotated = true;
        }
        break;
      }
      default: {
        break;
      }
    }
  }
};

const findScanEnd = (bytes: Uint8Array, start: number) => {
  let offset = start;

  while (offset < bytes.length) {
    if (bytes[offset] === 0xff) {
      const marker = offset;
      while (bytes[offset] === 0xff) {
        offset += 1;
      }
      const code = bytes[offset] ?? -1;
      if (code !== 0 && !(code >= 0xd0 && code <= 0xd7)) {
        return marker;
      }
    }
    offset += 1;
  }

  throw invalid();
};

const inspectJpegMetadata = (options: {
  inspection: Inspection;
  marker: number;
  payload: Uint8Array;
}) => {
  const { inspection, marker, payload } = options;

  if (marker === 0xee && startsWith(payload, 'Adobe')) {
    return 'keep';
  }

  if (marker === 0xe1 && startsWith(payload, 'Exif\0\0')) {
    inspectExif(inspection, payload.subarray(6));
  } else if (marker === 0xe1 && startsWith(payload, 'http://ns.adobe.com/x')) {
    inspection.findings.add('xmp');
  } else if (marker === 0xe2 && startsWith(payload, 'ICC_PROFILE\0')) {
    inspection.findings.add('profile');
    return 'profile';
  } else if (marker === 0xed) {
    inspection.findings.add('iptc');
  } else if (marker === 0xfe) {
    inspection.findings.add('comments');
  } else {
    inspection.findings.add('application');
  }

  return 'remove';
};

const jpegOrientation = (orientation: number) =>
  Uint8Array.of(
    0xff,
    0xe1,
    0,
    34, // APP1 marker and segment length
    0x45,
    0x78,
    0x69,
    0x66,
    0,
    0, // EXIF identifier
    0x49,
    0x49,
    42,
    0,
    8,
    0,
    0,
    0, // Little-endian TIFF header
    1,
    0, // One IFD entry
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
    0, // Orientation as one SHORT
    0,
    0,
    0,
    0, // No next IFD
  );

const inspectJpegSegment = (options: {
  inspection: Inspection;
  marker: number;
  segment: Uint8Array<ArrayBuffer>;
  payload: Uint8Array;
}) => {
  const { inspection, marker, segment, payload } = options;
  const disposition =
    (marker >= 0xe1 && marker <= 0xef) || marker === 0xfe
      ? inspectJpegMetadata({ inspection, marker, payload })
      : 'keep';

  if (disposition === 'profile') {
    inspection.parts.push({ bytes: segment, profile: true });
  } else if (disposition === 'keep') {
    inspection.parts.push({ bytes: segment });
  }
};

const inspectJpeg = (inspection: Inspection, bytes: Uint8Array<ArrayBuffer>) => {
  inspection.parts.push({ bytes: bytes.subarray(0, 2) });
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let offset = 2;
  let orientationIndex = 1;
  let sawScan = false;

  while (offset < bytes.length) {
    const start = offset;
    if (bytes[offset] !== 0xff) {
      throw invalid();
    }
    while (bytes[offset] === 0xff) {
      offset += 1;
    }
    const marker = bytes[offset];
    offset += 1;

    if (marker === 0xd9 && sawScan) {
      inspection.parts.push({ bytes: bytes.subarray(start, offset) });
      if (inspection.orientation !== undefined) {
        inspection.parts.splice(orientationIndex, 0, {
          bytes: jpegOrientation(inspection.orientation),
        });
      }
      if (offset < bytes.length) {
        inspection.findings.add('application');
      }
      return;
    }

    if (marker === 0x01) {
      inspection.parts.push({ bytes: bytes.subarray(start, offset) });
      continue;
    }

    if (
      marker === undefined ||
      marker < 0xc0 ||
      (marker >= 0xd0 && marker <= 0xd9) ||
      offset + 2 > bytes.length
    ) {
      throw invalid();
    }
    const length = view.getUint16(offset);
    const end = offset + length;
    if (length < 2 || end > bytes.length) {
      throw invalid();
    }

    if (marker === 0xda) {
      offset = findScanEnd(bytes, end);
      sawScan = true;
      inspection.parts.push({ bytes: bytes.subarray(start, offset) });
    } else {
      inspectJpegSegment({
        inspection,
        marker,
        segment: bytes.subarray(start, end),
        payload: bytes.subarray(offset + 2, end),
      });
      if (marker === 0xe0 && !sawScan) {
        orientationIndex = inspection.parts.length;
      }
      offset = end;
    }
  }

  throw invalid();
};

const PNG_SIGNATURE = [137, 80, 78, 71, 13, 10, 26, 10];
const PNG_PROFILES = new Set(['iCCP', 'sRGB', 'gAMA', 'cHRM']);
const PNG_TEXT = new Set(['tEXt', 'zTXt', 'iTXt']);

/* oxlint-disable eslint/no-bitwise -- PNG CRC-32 uses bitwise arithmetic. */
const crcTable = Uint32Array.from({ length: 256 }, (_, index) => {
  let crc = index;
  for (let bit = 0; bit < 8; bit += 1) {
    crc = (crc >>> 1) ^ (crc & 1 ? 0xed_b8_83_20 : 0);
  }
  return crc;
});

const pngCrc = (bytes: Uint8Array) => {
  let crc = 0xff_ff_ff_ff;
  for (const byte of bytes) {
    crc = (crc >>> 8) ^ (crcTable[(crc ^ byte) & 0xff] ?? 0);
  }
  return (crc ^ 0xff_ff_ff_ff) >>> 0;
};

/* oxlint-enable eslint/no-bitwise */

const inspectPng = (inspection: Inspection, bytes: Uint8Array<ArrayBuffer>) => {
  inspection.parts.push({ bytes: bytes.subarray(0, 8) });
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let sawData = false;

  for (let offset = 8; offset + 12 <= bytes.length;) {
    const size = view.getUint32(offset);
    const name = ascii(bytes.subarray(offset + 4, offset + 8));
    const dataEnd = offset + 8 + size;
    const end = dataEnd + 4;

    if (
      end > bytes.length ||
      !/^[A-Za-z]{4}$/u.test(name) ||
      (offset === 8 ? name !== 'IHDR' || size !== 13 : name === 'IHDR') ||
      pngCrc(bytes.subarray(offset + 4, dataEnd)) !== view.getUint32(dataEnd)
    ) {
      throw invalid();
    }

    const chunk = bytes.subarray(offset, end);
    if (PNG_PROFILES.has(name)) {
      inspection.findings.add('profile');
      inspection.parts.push({ bytes: chunk, profile: true });
    } else if (PNG_TEXT.has(name)) {
      inspection.findings.add('text');
      if (startsWith(bytes.subarray(offset + 8, dataEnd), 'XML:com.adobe.xmp\0')) {
        inspection.findings.add('xmp');
      }
    } else if (name === 'eXIf') {
      inspectExif(inspection, bytes.subarray(offset + 8, dataEnd));
    } else if (name === 'tIME') {
      inspection.findings.add('timestamp');
    } else {
      inspection.parts.push({ bytes: chunk });
    }

    sawData ||= name === 'IDAT';
    if (name === 'IEND' && sawData && size === 0) {
      if (end < bytes.length) {
        inspection.findings.add('application');
      }
      return;
    }
    if (name === 'IEND') {
      break;
    }
    offset = end;
  }

  throw invalid();
};

const inspectWebP = (inspection: Inspection, bytes: Uint8Array<ArrayBuffer>) => {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const riffEnd = view.getUint32(4, true) + 8;
  if (riffEnd < 12 || riffEnd > bytes.length + 1) {
    throw invalid();
  }
  const limit = Math.min(riffEnd, bytes.length);
  if (riffEnd < bytes.length) {
    inspection.findings.add('application');
  }
  inspection.parts.push({ bytes: bytes.subarray(0, 12) });
  let offset = 12;
  let sawImage = false;

  while (offset + 8 <= limit) {
    const name = ascii(bytes.subarray(offset, offset + 4));
    const size = view.getUint32(offset + 4, true);
    const dataEnd = offset + 8 + size;
    const end = dataEnd + (size % 2);
    if (dataEnd > limit || (name === 'VP8X' && (size !== 10 || offset !== 12))) {
      throw invalid();
    }

    const payload = bytes.subarray(offset + 8, dataEnd);
    let chunk = bytes.subarray(offset, Math.min(end, limit));
    if (end > limit) {
      const padded = new Uint8Array(end - offset);
      padded.set(chunk);
      chunk = padded;
    }
    switch (name) {
      case 'EXIF': {
        inspectExif(inspection, startsWith(payload, 'Exif\0\0') ? payload.subarray(6) : payload);
        break;
      }
      case 'XMP ': {
        inspection.findings.add('xmp');
        break;
      }
      case 'ICCP': {
        inspection.findings.add('profile');
        inspection.parts.push({ bytes: chunk, profile: true });
        break;
      }
      default: {
        inspection.parts.push({ bytes: chunk });
      }
    }
    sawImage ||= name === 'VP8 ' || name === 'VP8L' || name === 'ANMF';
    offset = end;
  }

  if (!sawImage || (offset !== riffEnd && offset !== riffEnd + 1)) {
    throw invalid();
  }
};

/**
 * Inspects image containers without decoding their pixel data.
 * @param bytes The source image bytes.
 * @returns The detected format, findings and reusable image chunks.
 * @throws {Error} When the image container is invalid or unsupported.
 */
export const inspectImageMetadata = (bytes: Uint8Array<ArrayBuffer>) => {
  const base = { findings: new Set<Finding>(), rotated: false, parts: [] };
  if (bytes[0] === 0xff && bytes[1] === 0xd8) {
    const inspection: Inspection = { ...base, format: 'jpeg' };
    inspectJpeg(inspection, bytes);
    return inspection;
  }
  if (PNG_SIGNATURE.every((byte, index) => bytes[index] === byte)) {
    const inspection: Inspection = { ...base, format: 'png' };
    inspectPng(inspection, bytes);
    return inspection;
  }
  if (bytes.length >= 12 && startsWith(bytes, 'RIFF') && startsWith(bytes.subarray(8), 'WEBP')) {
    const inspection: Inspection = { ...base, format: 'webp' };
    inspectWebP(inspection, bytes);
    return inspection;
  }
  throw invalid();
};

/**
 * Reassembles an inspected image with its selected color profile and original image data.
 * @param inspection The inspected source image.
 * @param keepProfile Whether to retain color information.
 * @returns The image bytes with the selected metadata removed.
 */
export const stripImageMetadata = (inspection: Inspection, keepProfile: boolean) => {
  const parts = inspection.parts.filter((part) => keepProfile || !part.profile);
  const output = new Uint8Array(parts.reduce((size, part) => size + part.bytes.length, 0));
  let offset = 0;
  for (const part of parts) {
    output.set(part.bytes, offset);
    offset += part.bytes.length;
  }
  if (inspection.format === 'webp') {
    new DataView(output.buffer).setUint32(4, output.length - 8, true);
    if (startsWith(output.subarray(12), 'VP8X')) {
      // oxlint-disable-next-line eslint/no-bitwise -- Clear the RIFF feature bits.
      output[20] = (output[20] ?? 0) & ~(keepProfile ? 0x0c : 0x2c);
    }
  }
  return output;
};
