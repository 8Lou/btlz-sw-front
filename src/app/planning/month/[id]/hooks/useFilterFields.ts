import { useMemo } from 'react';
import type { MonthlyPlanningRow } from '../model/MonthlyPlanningRow';
import { STRATEGY_OPTIONS } from '../model/Strategy';
import {
  extractUniqueValues,
  extractSelectOptions,
  extractClusterOptions,
} from '../utils/tableDataUtils';

export const useFilterFields = (data?: MonthlyPlanningRow[]) => {
  return useMemo(() => {
    const source = data ?? [];
    const rows = source.map((d) => ({ original: d }));

    const strategyFromData = extractSelectOptions(rows, (r) => r.strategy);
    const strategyOptions =
      strategyFromData.length > 0
        ? strategyFromData
        : STRATEGY_OPTIONS.map((v) => ({ title: v, value: v }));

    return {
      nmId: extractUniqueValues(rows, (r) => r.nmId, String).sort((a, b) => Number(a) - Number(b)),
      abcCategory: extractSelectOptions(rows, (r) => r.abcCategory),
      strategy: strategyOptions,
      mainCluster: extractClusterOptions(rows),
    };
  }, [data]);
};
