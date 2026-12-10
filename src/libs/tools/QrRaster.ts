/**
 * Draws an SVG document onto a canvas and encodes it as an image. Runs in the browser only.
 * @param options The SVG markup, the output size in pixels and the image MIME type.
 * @returns The encoded image.
 * @throws {Error} When the browser cannot provide a 2D canvas.
 */
export const rasterizeSvg = async (options: {
  svg: string;
  size: number;
  type: 'image/png' | 'image/jpeg';
}) => {
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(options.svg)}`;
  await image.decode();

  const canvas = new OffscreenCanvas(options.size, options.size);
  const context = canvas.getContext('2d');

  if (!context) {
    throw new Error('Canvas is unavailable');
  }

  context.drawImage(image, 0, 0, options.size, options.size);

  return await canvas.convertToBlob({ type: options.type, quality: 0.92 });
};

/**
 * Reads a file as a base64 data URL so it can be embedded in an SVG.
 * @param file The file to read, small enough to hold in memory.
 * @returns The data URL.
 */
export const readFileAsDataUrl = async (file: File) => {
  const bytes = new Uint8Array(await file.arrayBuffer());
  let binary = '';

  for (const byte of bytes) {
    binary += String.fromCodePoint(byte);
  }

  return `data:${file.type};base64,${btoa(binary)}`;
};
