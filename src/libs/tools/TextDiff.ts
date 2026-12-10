import { diffArrays, diffChars, diffWords } from 'diff';

export type DiffMode = 'chars' | 'words' | 'lines';

export type DiffSegment = {
  kind: 'added' | 'removed' | 'unchanged';
  value: string;
};

const toKind = (change: { added: boolean; removed: boolean }): DiffSegment['kind'] => {
  if (change.added) {
    return 'added';
  }

  return change.removed ? 'removed' : 'unchanged';
};

const normalizeLine = (
  line: string,
  options: { ignoreCase: boolean; ignoreWhitespace: boolean },
) => {
  const spaced = options.ignoreWhitespace ? line.trim().replaceAll(/\s+/gu, ' ') : line;

  return options.ignoreCase ? spaced.toLowerCase() : spaced;
};

/**
 * Compares two texts and returns the changes as ordered segments.
 * Line mode keeps one segment per change group, each line ending with a newline.
 * @param options The texts, the diff granularity and the comparison flags. `ignoreWhitespace`
 * only applies to line mode, where it trims lines and collapses inner whitespace.
 * @returns The segments with the number of added and removed units (characters, words or lines).
 */
export const computeDiff = (options: {
  oldText: string;
  newText: string;
  mode: DiffMode;
  ignoreCase: boolean;
  ignoreWhitespace: boolean;
}) => {
  const changes =
    options.mode === 'lines'
      ? diffArrays(options.oldText.split(/\r?\n/u), options.newText.split(/\r?\n/u), {
          comparator: (left, right) =>
            normalizeLine(left, options) === normalizeLine(right, options),
        }).map((change) => ({
          ...change,
          value: change.value.map((line) => `${line}\n`).join(''),
        }))
      : (options.mode === 'words' ? diffWords : diffChars)(options.oldText, options.newText, {
          ignoreCase: options.ignoreCase,
        });

  const segments: DiffSegment[] = changes.map((change) => ({
    kind: toKind(change),
    value: change.value,
  }));

  return {
    segments,
    added: changes.reduce((sum, change) => sum + (change.added ? change.count : 0), 0),
    removed: changes.reduce((sum, change) => sum + (change.removed ? change.count : 0), 0),
  };
};
