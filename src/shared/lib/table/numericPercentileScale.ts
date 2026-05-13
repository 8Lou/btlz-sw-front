/**
 * Утилиты для шкал условного форматирования по колонке: выборка чисел, линейный перцентиль, min/max + граница P%.
 * Без привязки к домену чек-листа — переиспользование в любых таблицах.
 */

export function collectFiniteNumbersFromRows<TRow>(
  rows: readonly TRow[],
  getValue: (row: TRow) => unknown,
  excludeZero?: boolean,
): number[] {
  const out: number[] = [];

  for (const row of rows) {
    const v = getValue(row);

    if (typeof v !== 'number' || !Number.isFinite(v)) continue;

    if (excludeZero && v === 0) continue;

    out.push(v);
  }

  return out;
}

/**
 * Линейная интерполяция перцентиля по уже отсортированному по возрастанию ряду.
 * `pPercent` в диапазоне 0–100 (как в Excel по позиции в ряду).
 */
export function linearPercentile(sortedAsc: readonly number[], pPercent: number): number | null {
  if (sortedAsc.length === 0) return null;

  if (sortedAsc.length === 1) return sortedAsc[0]!;

  const p = Math.min(100, Math.max(0, pPercent));
  const rank = (p / 100) * (sortedAsc.length - 1);
  const lowerIndex = Math.floor(rank);
  const upperIndex = Math.ceil(rank);

  if (lowerIndex >= upperIndex) return sortedAsc[lowerIndex];

  return (
    sortedAsc[lowerIndex] + (sortedAsc[upperIndex] - sortedAsc[lowerIndex]) * (rank - lowerIndex)
  );
}

export interface NumericColumnScaleOptions {
  excludeZero?: boolean;
  gradientScalePercentile?: number | null;
}

export interface NumericColumnScale {
  min: number | null;
  max: number | null;
  columnGradientScaleUpper: number | null;
}

export function getNumericColumnMinMaxPercentileUpper<TRow>(
  rows: readonly TRow[],
  getValue: (row: TRow) => unknown,
  options?: NumericColumnScaleOptions,
): NumericColumnScale {
  const values = collectFiniteNumbersFromRows(rows, getValue, options?.excludeZero);

  if (values.length === 0) {
    return { min: null, max: null, columnGradientScaleUpper: null };
  }

  const sorted = [...values].sort((a, b) => a - b);
  const min = sorted[0];
  const max = sorted[sorted.length - 1];
  const p = options?.gradientScalePercentile;
  const columnGradientScaleUpper =
    p != null && p >= 0 && p <= 100 ? linearPercentile(sorted, p) : null;

  return { min, max, columnGradientScaleUpper };
}
