import { describe, expect, it } from 'vitest';
import { getOutputName, getSavingsPercent, makeUniqueNames, toSizeUnit } from './ImageConvert';

describe('Image convert', () => {
  describe(getOutputName, () => {
    it('swaps the extension for the output format', () => {
      expect(getOutputName('photo.final.PNG', 'webp')).toBe('photo.final.webp');
      expect(getOutputName('scan.webp', 'jpeg')).toBe('scan.jpg');
    });

    it('adds an extension to names without one', () => {
      expect(getOutputName('README', 'png')).toBe('README.png');
      expect(getOutputName('.hidden', 'png')).toBe('.hidden.png');
    });
  });

  describe(makeUniqueNames, () => {
    it('numbers repeated names case-insensitively', () => {
      expect(makeUniqueNames(['a.webp', 'b.webp', 'A.webp', 'a.webp'])).toStrictEqual([
        'a.webp',
        'b.webp',
        'A (2).webp',
        'a (3).webp',
      ]);
    });
  });

  describe(getSavingsPercent, () => {
    it('returns the size reduction as a percentage', () => {
      expect(getSavingsPercent(1000, 250)).toBe(75);
    });

    it('returns a negative value when the file grows', () => {
      expect(getSavingsPercent(100, 150)).toBe(-50);
    });

    it('returns zero for an empty original', () => {
      expect(getSavingsPercent(0, 10)).toBe(0);
    });
  });

  describe(toSizeUnit, () => {
    it('picks bytes, kilobytes or megabytes', () => {
      expect(toSizeUnit(512)).toStrictEqual({ value: 512, unit: 'byte' });
      expect(toSizeUnit(1536)).toStrictEqual({ value: 1.5, unit: 'kilobyte' });
      expect(toSizeUnit(3 * 1024 * 1024)).toStrictEqual({ value: 3, unit: 'megabyte' });
    });
  });
});
