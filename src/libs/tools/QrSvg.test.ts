import { describe, expect, it } from 'vitest';
import { buildQrSvg, createQrMatrix } from './QrSvg';

describe('QR SVG', () => {
  describe(createQrMatrix, () => {
    it('creates a version 1 matrix for short text', () => {
      expect(createQrMatrix('hi', 'M').size).toBe(21);
    });

    it('throws for a payload that does not fit', () => {
      expect(() => createQrMatrix('x'.repeat(5000), 'H')).toThrow(/too big/u);
    });
  });

  describe(buildQrSvg, () => {
    const matrix = { size: 2, data: [1, 0, 0, 1] };

    it('draws one square per dark module inside the margin', () => {
      const svg = buildQrSvg({ matrix, size: 100, margin: 1, dark: '#000', light: '#fff' });

      expect(svg).toContain('viewBox="0 0 4 4"');
      expect(svg).toContain('d="M1 1h1v1h-1zM2 2h1v1h-1z"');
    });

    it('adds the logo image when given', () => {
      const svg = buildQrSvg({
        matrix,
        size: 100,
        margin: 0,
        dark: '#000',
        light: '#fff',
        logo: 'data:image/png;base64,AAA',
      });

      expect(svg).toContain('<image href="data:image/png;base64,AAA"');
    });
  });
});
