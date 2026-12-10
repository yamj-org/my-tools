import { describe, expect, it } from 'vitest';
import { getTextStats } from './TextStats';

describe('Text stats', () => {
  it('returns zeros for empty text', () => {
    expect(getTextStats('')).toStrictEqual({
      words: 0,
      characters: 0,
      charactersNoSpaces: 0,
      lines: 0,
      sentences: 0,
      paragraphs: 0,
      readingMinutes: 0,
    });
  });

  it('counts words and characters in English text', () => {
    const stats = getTextStats('Hello world, again.');

    expect(stats.words).toBe(3);
    expect(stats.characters).toBe(19);
    expect(stats.charactersNoSpaces).toBe(17);
    expect(stats.sentences).toBe(1);
  });

  it('counts Vietnamese diacritics as single characters', () => {
    const stats = getTextStats('Xin chào thế giới');

    expect(stats.words).toBe(4);
    expect(stats.characters).toBe(17);
  });

  it('counts lines, sentences and paragraphs', () => {
    const stats = getTextStats('First line. Second sentence!\nSame paragraph.\n\nNew paragraph?');

    expect(stats.lines).toBe(4);
    expect(stats.sentences).toBe(4);
    expect(stats.paragraphs).toBe(2);
  });

  it('rounds reading time up to whole minutes', () => {
    expect(getTextStats('word '.repeat(201)).readingMinutes).toBe(2);
  });
});
