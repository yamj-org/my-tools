import { describe, expect, it } from 'vitest';
import { moveItem, parseOrder } from './ToolOrder';

const IDS = ['a', 'b', 'c', 'd'] as const;

describe('Tool order', () => {
  describe(moveItem, () => {
    it('moves an item down the list', () => {
      expect(moveItem(IDS, 0, 2)).toStrictEqual(['b', 'c', 'a', 'd']);
    });

    it('moves an item up the list', () => {
      expect(moveItem(IDS, 3, 1)).toStrictEqual(['a', 'd', 'b', 'c']);
    });

    it('keeps the list when the source index is out of range', () => {
      expect(moveItem(IDS, 9, 0)).toStrictEqual(['a', 'b', 'c', 'd']);
    });
  });

  describe(parseOrder, () => {
    it('returns the default order when nothing is saved', () => {
      expect(parseOrder(null, IDS)).toStrictEqual(['a', 'b', 'c', 'd']);
    });

    it('restores a saved order', () => {
      expect(parseOrder('["d","c","b","a"]', IDS)).toStrictEqual(['d', 'c', 'b', 'a']);
    });

    it('drops unknown and repeated ids and appends missing ones', () => {
      expect(parseOrder('["c","x","c",1,"a"]', IDS)).toStrictEqual(['c', 'a', 'b', 'd']);
    });

    it('falls back to the default order for corrupt data', () => {
      expect(parseOrder('{oops', IDS)).toStrictEqual(['a', 'b', 'c', 'd']);
      expect(parseOrder('{"a":1}', IDS)).toStrictEqual(['a', 'b', 'c', 'd']);
    });
  });
});
