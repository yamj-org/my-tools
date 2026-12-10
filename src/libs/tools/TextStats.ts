const WORDS_PER_MINUTE = 200;

export type TextStats = {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  lines: number;
  sentences: number;
  paragraphs: number;
  readingMinutes: number;
};

const countSegments = (text: string, granularity: 'grapheme' | 'word' | 'sentence') => {
  const segmenter = new Intl.Segmenter(undefined, { granularity });
  let count = 0;

  for (const segment of segmenter.segment(text)) {
    if (granularity === 'word' && !segment.isWordLike) {
      continue;
    }

    if (granularity === 'sentence' && segment.segment.trim() === '') {
      continue;
    }

    count += 1;
  }

  return count;
};

/**
 * Computes word, character, line, sentence and paragraph counts for a text.
 * @param text The text to measure.
 * @returns The text statistics, with characters counted as user-perceived graphemes.
 */
export const getTextStats = (text: string): TextStats => {
  const words = countSegments(text, 'word');

  return {
    words,
    characters: countSegments(text, 'grapheme'),
    charactersNoSpaces: countSegments(text.replaceAll(/\s/gu, ''), 'grapheme'),
    lines: text === '' ? 0 : text.split(/\r\n|\r|\n/u).length,
    sentences: countSegments(text, 'sentence'),
    paragraphs: text.split(/(?:\r?\n\s*){2,}/u).filter((part) => part.trim() !== '').length,
    readingMinutes: Math.ceil(words / WORDS_PER_MINUTE),
  };
};
