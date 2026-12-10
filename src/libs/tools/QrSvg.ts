import { create } from 'qrcode';

export type QrErrorLevel = 'L' | 'M' | 'Q' | 'H';

export type QrMatrix = {
  size: number;
  data: ArrayLike<number>;
};

/** Share of the QR code width covered by a logo; error correction H recovers up to 30%. */
const LOGO_RATIO = 0.22;

/**
 * Encodes a payload into a QR module matrix.
 * @param payload The text to encode.
 * @param errorLevel The error correction level.
 * @returns The square matrix, where a non-zero value is a dark module.
 * @throws {Error} When the payload is too long for a QR code.
 */
export const createQrMatrix = (payload: string, errorLevel: QrErrorLevel): QrMatrix =>
  create(payload, { errorCorrectionLevel: errorLevel }).modules;

const escapeAttribute = (value: string) =>
  value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');

/**
 * Draws a QR matrix as a standalone SVG document.
 * @param options The matrix, the output size in pixels, the quiet-zone margin in modules,
 * the foreground and background colours, and an optional logo as a data URL.
 * @returns The SVG markup.
 */
export const buildQrSvg = (options: {
  matrix: QrMatrix;
  size: number;
  margin: number;
  dark: string;
  light: string;
  logo?: string;
}) => {
  const { matrix, margin } = options;
  const total = matrix.size + margin * 2;
  let path = '';

  for (let row = 0; row < matrix.size; row += 1) {
    for (let column = 0; column < matrix.size; column += 1) {
      if (matrix.data[row * matrix.size + column]) {
        path += `M${column + margin} ${row + margin}h1v1h-1z`;
      }
    }
  }

  const logoSize = matrix.size * LOGO_RATIO;
  const logoStart = (total - logoSize) / 2;
  const padding = logoSize * 0.1;
  const logo = options.logo
    ? `<rect x="${logoStart - padding}" y="${logoStart - padding}" width="${logoSize + padding * 2}" height="${logoSize + padding * 2}" rx="${padding}" fill="${escapeAttribute(options.light)}"/><image href="${escapeAttribute(options.logo)}" x="${logoStart}" y="${logoStart}" width="${logoSize}" height="${logoSize}" preserveAspectRatio="xMidYMid meet"/>`
    : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${options.size}" height="${options.size}" shape-rendering="crispEdges"><rect width="${total}" height="${total}" fill="${escapeAttribute(options.light)}"/><path d="${path}" fill="${escapeAttribute(options.dark)}"/>${logo}</svg>`;
};
