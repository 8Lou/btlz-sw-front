export function getNumericColumnMaximums<TRow, TKey extends string>(
  rows: readonly TRow[],
  getters: Record<TKey, (row: TRow) => unknown>,
): Record<TKey, number> {
  const keys = Object.keys(getters) as TKey[];
  const result = Object.fromEntries(keys.map((key) => [key, 0])) as Record<TKey, number>;

  for (const row of rows) {
    for (const key of keys) {
      const raw = getters[key](row);
      const value = typeof raw === 'number' && Number.isFinite(raw) ? raw : 0;

      result[key] = Math.max(result[key], value);
    }
  }

  return result;
}
