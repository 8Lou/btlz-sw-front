import type { MonthlyPlanningRow } from '../model/MonthlyPlanningRow';

export const extractUniqueValues = <T,>(
  rows: { original: MonthlyPlanningRow }[],
  extractor: (row: MonthlyPlanningRow) => T,
  transform?: (value: T) => string,
): string[] => {
  const values = Array.from(new Set(rows.map((r) => extractor(r.original))));
  return values
    .filter((v) => v !== null && v !== undefined && v !== '')
    .map((v) => (transform ? transform(v) : String(v)))
    .sort();
};

export const extractSelectOptions = (
  rows: { original: MonthlyPlanningRow }[],
  extractor: (row: MonthlyPlanningRow) => string | null,
): Array<{ title: string; value: string }> => {
  return extractUniqueValues(rows, extractor)
    .sort()
    .map((v) => ({ title: v, value: v }));
};
