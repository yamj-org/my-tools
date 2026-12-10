/**
 * Moves one item of a list to another position.
 * @param items The list.
 * @param from The index of the item to move.
 * @param to The index the item ends up at.
 * @returns A new list; the same items when `from` is out of range.
 */
export const moveItem = <T>(items: readonly T[], from: number, to: number) => {
  const next = [...items];
  const [item] = next.splice(from, 1);

  if (item === undefined) {
    return [...items];
  }

  next.splice(to, 0, item);

  return next;
};

/**
 * Reads a saved order, keeping only known ids once and appending any id it misses,
 * so tools added later still show up.
 * @param raw The saved JSON, or null when nothing is saved.
 * @param ids Every known id, in default order.
 * @returns A full order of the known ids.
 */
export const parseOrder = <T extends string>(raw: string | null, ids: readonly T[]) => {
  let stored: unknown = [];

  try {
    stored = JSON.parse(raw ?? '[]');
  } catch {
    // Corrupt data falls back to the default order.
  }

  const known = Array.isArray(stored)
    ? stored.flatMap((value: unknown) => ids.filter((id) => id === value))
    : [];
  const unique = [...new Set(known)];

  return [...unique, ...ids.filter((id) => !unique.includes(id))];
};
