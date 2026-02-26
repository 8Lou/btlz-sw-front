import { useMemo } from 'react';
import type { Table } from '@tanstack/react-table';
import type { MonthlyPlanningRow } from '../model/MonthlyPlanningRow';
import { extractUniqueValues, extractSelectOptions } from '../utils/tableDataUtils';

// for extracting filter fields from the table
export const useFilterFields = (table: Table<MonthlyPlanningRow>) => {
  return useMemo(() => {
    const rows = table.getCoreRowModel().rows;

    return {
      nmId: extractUniqueValues(rows, (r) => r.nmId, String).sort((a, b) => Number(a) - Number(b)),
      abcCategory: extractSelectOptions(rows, (r) => r.abcCategory),
      strategy: extractSelectOptions(rows, (r) => r.strategy),
      mainCluster: extractSelectOptions(rows, (r) => r.mainCluster ?? null),
    };
  }, [table]);
};
