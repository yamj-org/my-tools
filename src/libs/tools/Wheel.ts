export const WHEEL_MIN_ENTRIES = 2;
export const WHEEL_MAX_ENTRIES = 200;

const FULL_TURN = 360;

const normalizeAngle = (degrees: number) => ((degrees % FULL_TURN) + FULL_TURN) % FULL_TURN;

/**
 * Splits textarea input into trimmed, non-empty entries.
 * @param text One entry per line.
 * @returns The entries in input order.
 */
export const parseEntries = (text: string) =>
  text
    .split(/\r?\n/u)
    .map((line) => line.trim())
    .filter((line) => line !== '');

/**
 * Returns a uniformly distributed random integer in `[0, max)` using the Web Crypto API.
 * @param max The exclusive upper bound, greater than 0.
 * @returns The random integer.
 */
export const randomIndex = (max: number) => {
  // Rejection sampling avoids modulo bias.
  const limit = Math.floor(0x1_00_00_00_00 / max) * max;
  const buffer = new Uint32Array(1);

  do {
    crypto.getRandomValues(buffer);
  } while ((buffer[0] ?? 0) >= limit);

  return (buffer[0] ?? 0) % max;
};

/**
 * Shuffles entries with the Fisher-Yates algorithm.
 * @param entries The entries to shuffle.
 * @returns A new shuffled array.
 */
export const shuffleEntries = <T>(entries: readonly T[]) => {
  const result = [...entries];

  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = randomIndex(i + 1);
    const current = result[i];
    const swap = result[j];

    if (current !== undefined && swap !== undefined) {
      result[i] = swap;
      result[j] = current;
    }
  }

  return result;
};

/**
 * Computes the final wheel rotation that stops the winning segment under the top pointer.
 * Segment `i` spans `[i * size, (i + 1) * size)` degrees clockwise from the top.
 * @param options The current rotation, entry count, winner index, extra full spins and the
 * offset inside the segment, from 0 to 1.
 * @returns The absolute rotation in degrees, always greater than the current rotation.
 */
export const getTargetRotation = (options: {
  currentRotation: number;
  count: number;
  winnerIndex: number;
  spins: number;
  offset: number;
}) => {
  const size = FULL_TURN / options.count;
  const winnerAngle = (options.winnerIndex + options.offset) * size;
  const delta = normalizeAngle(-winnerAngle - options.currentRotation);

  return options.currentRotation + options.spins * FULL_TURN + delta;
};

/**
 * Finds which segment sits under the top pointer for a rotation.
 * @param rotation The wheel rotation in degrees.
 * @param count The number of segments.
 * @returns The segment index.
 */
export const getIndexAtPointer = (rotation: number, count: number) =>
  Math.floor(normalizeAngle(-rotation) / (FULL_TURN / count)) % count;
