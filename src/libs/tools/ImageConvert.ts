export type ImageFormat = 'webp' | 'png' | 'jpeg';

const IMAGE_MIME_TYPES: Record<ImageFormat, string> = {
  webp: 'image/webp',
  png: 'image/png',
  jpeg: 'image/jpeg',
};

/** Raised when the browser cannot encode the requested output format. */
export class UnsupportedFormatError extends Error {
  override name = 'UnsupportedFormatError';
}

const EXTENSIONS: Record<ImageFormat, string> = {
  webp: 'webp',
  png: 'png',
  jpeg: 'jpg',
};

/**
 * Replaces the extension of a file name with the one of the output format.
 * @param name The original file name.
 * @param format The output format.
 * @returns The new file name.
 */
export const getOutputName = (name: string, format: ImageFormat) => {
  const dot = name.lastIndexOf('.');
  const base = dot > 0 ? name.slice(0, dot) : name;

  return `${base}.${EXTENSIONS[format]}`;
};

/**
 * Makes file names unique by adding ` (2)`, ` (3)`… before the extension of repeats.
 * @param names The file names, in order.
 * @returns The unique names, in the same order.
 */
export const makeUniqueNames = (names: readonly string[]) => {
  const used = new Set<string>();

  return names.map((name) => {
    const dot = name.lastIndexOf('.');
    const base = dot > 0 ? name.slice(0, dot) : name;
    const extension = dot > 0 ? name.slice(dot) : '';
    let candidate = name;

    for (let index = 2; used.has(candidate.toLowerCase()); index += 1) {
      candidate = `${base} (${index})${extension}`;
    }

    used.add(candidate.toLowerCase());

    return candidate;
  });
};

/**
 * Computes how much smaller the converted file is, as a whole percentage.
 * @param originalBytes The size before conversion.
 * @param convertedBytes The size after conversion.
 * @returns The saving, negative when the file grew.
 */
export const getSavingsPercent = (originalBytes: number, convertedBytes: number) =>
  originalBytes === 0 ? 0 : Math.round((1 - convertedBytes / originalBytes) * 100);

/**
 * Splits a byte count into a value and a unit for display.
 * @param bytes The size in bytes.
 * @returns The value rounded for display and its unit.
 */
export const toSizeUnit = (bytes: number) => {
  if (bytes < 1024) {
    return { value: bytes, unit: 'byte' } as const;
  }

  if (bytes < 1024 * 1024) {
    return { value: bytes / 1024, unit: 'kilobyte' } as const;
  }

  return { value: bytes / (1024 * 1024), unit: 'megabyte' } as const;
};

/**
 * Re-encodes an image file in the browser. JPEG output gets a white background
 * because it has no transparency.
 * @param options The source file, the output format and the quality from 0 to 1.
 * @returns The converted image.
 * @throws {UnsupportedFormatError} When the browser cannot encode the format.
 * @throws {Error} When the browser cannot decode the file.
 */
export const convertImage = async (options: {
  file: Blob;
  format: ImageFormat;
  quality: number;
}) => {
  const bitmap = await createImageBitmap(options.file);
  const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
  const context = canvas.getContext('2d');

  if (!context) {
    throw new Error('Canvas is unavailable');
  }

  if (options.format === 'jpeg') {
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, bitmap.width, bitmap.height);
  }

  context.drawImage(bitmap, 0, 0);
  bitmap.close();

  const type = IMAGE_MIME_TYPES[options.format];
  const blob = await canvas.convertToBlob({ type, quality: options.quality });

  // Browsers that cannot encode a format silently fall back to PNG.
  if (blob.type !== type) {
    throw new UnsupportedFormatError(`Encoding ${type} is not supported`);
  }

  return { blob, width: canvas.width, height: canvas.height };
};
