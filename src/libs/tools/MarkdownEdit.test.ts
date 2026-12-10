import { describe, expect, it } from 'vitest';
import { prefixLines, wrapSelection } from './MarkdownEdit';

describe('Markdown edit', () => {
  describe(wrapSelection, () => {
    it('wraps the selected word and keeps it selected', () => {
      expect(
        wrapSelection({
          text: 'make this bold',
          selectionStart: 10,
          selectionEnd: 14,
          before: '**',
          after: '**',
          placeholder: 'text',
        }),
      ).toStrictEqual({ text: 'make this **bold**', selectionStart: 12, selectionEnd: 16 });
    });

    it('inserts a placeholder without a selection', () => {
      expect(
        wrapSelection({
          text: 'ab',
          selectionStart: 1,
          selectionEnd: 1,
          before: '[',
          after: '](https://)',
          placeholder: 'link',
        }).text,
      ).toBe('a[link](https://)b');
    });
  });

  describe(prefixLines, () => {
    it('prefixes every selected line', () => {
      expect(
        prefixLines({ text: 'one\ntwo\nthree', selectionStart: 1, selectionEnd: 5, prefix: '- ' }),
      ).toStrictEqual({ text: '- one\n- two\nthree', selectionStart: 0, selectionEnd: 11 });
    });

    it('prefixes the current line when nothing is selected', () => {
      expect(
        prefixLines({ text: 'one\ntwo', selectionStart: 6, selectionEnd: 6, prefix: '# ' }).text,
      ).toBe('one\n# two');
    });
  });
});
