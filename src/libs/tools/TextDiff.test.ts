import { describe, expect, it } from 'vitest';
import { computeDiff } from './TextDiff';

const base = { ignoreCase: false, ignoreWhitespace: false };

describe(computeDiff, () => {
  it('marks inserted and deleted characters', () => {
    const result = computeDiff({ ...base, oldText: 'cat', newText: 'cart', mode: 'chars' });

    expect(result.segments).toStrictEqual([
      { kind: 'unchanged', value: 'ca' },
      { kind: 'added', value: 'r' },
      { kind: 'unchanged', value: 't' },
    ]);
    expect(result.added).toBe(1);
    expect(result.removed).toBe(0);
  });

  it('replaces whole words in word mode', () => {
    const result = computeDiff({
      ...base,
      oldText: 'the quick fox',
      newText: 'the slow fox',
      mode: 'words',
    });

    expect(result.segments.filter((segment) => segment.kind === 'removed')).toStrictEqual([
      { kind: 'removed', value: 'quick' },
    ]);
    expect(result.segments.filter((segment) => segment.kind === 'added')).toStrictEqual([
      { kind: 'added', value: 'slow' },
    ]);
  });

  it('counts changed lines in line mode', () => {
    const result = computeDiff({
      ...base,
      oldText: 'a\nb\nc',
      newText: 'a\nB\nc\nd',
      mode: 'lines',
    });

    expect(result.removed).toBe(1);
    expect(result.added).toBe(2);
  });

  it('ignores case when asked', () => {
    const result = computeDiff({
      ...base,
      ignoreCase: true,
      oldText: 'Hello',
      newText: 'hello',
      mode: 'chars',
    });

    expect(result.added + result.removed).toBe(0);
  });

  it('ignores whitespace differences in line mode', () => {
    const result = computeDiff({
      ...base,
      ignoreWhitespace: true,
      oldText: 'a  b\n  c',
      newText: 'a b\nc  ',
      mode: 'lines',
    });

    expect(result.added + result.removed).toBe(0);
  });
});
