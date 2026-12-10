export type TextEdit = {
  text: string;
  selectionStart: number;
  selectionEnd: number;
};

/**
 * Wraps the selected text with markers, or inserts a placeholder between them when nothing is selected.
 * @param options The current text and selection, the markers and the placeholder.
 * @returns The new text with the wrapped content selected.
 */
export const wrapSelection = (options: {
  text: string;
  selectionStart: number;
  selectionEnd: number;
  before: string;
  after: string;
  placeholder: string;
}): TextEdit => {
  const selected = options.text.slice(options.selectionStart, options.selectionEnd);
  const content = selected === '' ? options.placeholder : selected;
  const start = options.selectionStart + options.before.length;

  return {
    text: `${options.text.slice(0, options.selectionStart)}${options.before}${content}${options.after}${options.text.slice(options.selectionEnd)}`,
    selectionStart: start,
    selectionEnd: start + content.length,
  };
};

/**
 * Adds a prefix to every line touched by the selection, such as `# ` or `- `.
 * @param options The current text and selection and the prefix to add.
 * @returns The new text with the prefixed lines selected.
 */
export const prefixLines = (options: {
  text: string;
  selectionStart: number;
  selectionEnd: number;
  prefix: string;
}): TextEdit => {
  const lineStart = options.text.lastIndexOf('\n', options.selectionStart - 1) + 1;
  const nextBreak = options.text.indexOf('\n', options.selectionEnd);
  const lineEnd = nextBreak === -1 ? options.text.length : nextBreak;
  const block = options.text
    .slice(lineStart, lineEnd)
    .split('\n')
    .map((line) => `${options.prefix}${line}`)
    .join('\n');

  return {
    text: `${options.text.slice(0, lineStart)}${block}${options.text.slice(lineEnd)}`,
    selectionStart: lineStart,
    selectionEnd: lineStart + block.length,
  };
};
