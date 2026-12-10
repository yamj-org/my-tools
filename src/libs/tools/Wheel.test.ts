import { describe, expect, it } from 'vitest';
import {
  getIndexAtPointer,
  getTargetRotation,
  parseEntries,
  randomIndex,
  shuffleEntries,
} from './Wheel';

describe('Wheel', () => {
  describe(parseEntries, () => {
    it('drops blank lines and trims names', () => {
      expect(parseEntries('  Ann \n\n Bob\r\n   \nCid')).toStrictEqual(['Ann', 'Bob', 'Cid']);
    });
  });

  describe(randomIndex, () => {
    it('stays within bounds', () => {
      for (let i = 0; i < 500; i += 1) {
        const value = randomIndex(7);

        expect(value).toBeGreaterThanOrEqual(0);
        expect(value).toBeLessThan(7);
      }
    });

    it('hits every index over many draws', () => {
      const seen = new Set(Array.from({ length: 2000 }, () => randomIndex(5)));

      expect(seen.size).toBe(5);
    });
  });

  describe(shuffleEntries, () => {
    it('keeps the same entries', () => {
      const entries = ['a', 'b', 'c', 'd', 'e'];

      expect(shuffleEntries(entries).toSorted()).toStrictEqual(entries);
    });
  });

  describe(getTargetRotation, () => {
    it.each([
      { count: 2, winnerIndex: 0, currentRotation: 0 },
      { count: 2, winnerIndex: 1, currentRotation: 90 },
      { count: 7, winnerIndex: 3, currentRotation: 1234 },
      { count: 200, winnerIndex: 199, currentRotation: 45.5 },
    ])('stops on winner $winnerIndex of $count', (testCase) => {
      const rotation = getTargetRotation({ ...testCase, spins: 5, offset: 0.5 });

      expect(rotation).toBeGreaterThan(testCase.currentRotation + 5 * 360 - 1);
      expect(getIndexAtPointer(rotation, testCase.count)).toBe(testCase.winnerIndex);
    });
  });

  describe(getIndexAtPointer, () => {
    it('returns the first segment when the wheel is not rotated', () => {
      expect(getIndexAtPointer(0.1, 4)).toBe(3);
      expect(getIndexAtPointer(-0.1, 4)).toBe(0);
    });
  });
});
