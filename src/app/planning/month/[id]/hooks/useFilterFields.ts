import { useMemo } from 'react';
import type { MonthlyPlanningRow } from '../model/MonthlyPlanningRow';
import { extractUniqueValues, extractSelectOptions } from '../utils/tableDataUtils';

export const useFilterFields = (data?: MonthlyPlanningRow[]) => {
  return useMemo(() => {
    const source = data ?? [];
    const rows = source.map((d) => ({ original: d }));

    return {
      nmId: extractUniqueValues(rows, (r) => r.nmId, String).sort((a, b) => Number(a) - Number(b)),
      abcCategory: extractSelectOptions(rows, (r) => r.abcCategory),
      strategy: extractSelectOptions(rows, (r) => r.strategy),
      mainCluster: extractSelectOptions(rows, (r) => r.mainCluster ?? null),
    };
  }, [data]);
};
