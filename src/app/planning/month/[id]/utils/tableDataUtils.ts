import type { MonthlyPlanningRow } from '../model/MonthlyPlanningRow';

export const extractUniqueValues = <T>(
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

// Extracts cluster options from mainCluster and clusters/cluster_options arrays
export const extractClusterOptions = (
  rows: { original: MonthlyPlanningRow }[],
): Array<{ title: string; value: string }> => {
  const set = new Set<string>();
  for (const { original } of rows) {
    if (original.mainCluster) set.add(original.mainCluster);
    const clusters = original.clusters ?? original.cluster_options ?? [];
    for (const c of clusters) {
      if (c && typeof c === 'string') set.add(c);
    }
  }
  return Array.from(set)
    .sort()
    .map((v) => ({ title: v, value: v }));
};
