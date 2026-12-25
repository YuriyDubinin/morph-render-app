/**
 * Takes one item from every group in turn, so any list starts with a variety:
 * [[a1, a2], [b1, b2]] → [a1, b1, a2, b2].
 */
export function alternate<T>(groups: T[][]): T[] {
  const longest = Math.max(...groups.map((group) => group.length));
  return Array.from({ length: longest }, (_, index) =>
    groups.flatMap((group) => group.slice(index, index + 1)),
  ).flat();
}
