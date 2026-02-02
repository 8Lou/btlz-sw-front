'use client';
import { useQueryClient } from '@tanstack/react-query';
import type { SortingState } from '@tanstack/react-table';
import { useEffect, useMemo } from 'react';
import { MonthlyPlanningFilters } from './types';
import { monthlyPlanningQueryKeys } from './useMonthlyPlanningQuery';
import { useMonthlyPlanningQuery } from './useMonthlyPlanningQuery';
import { mockPlanningMonthTableData } from '@/app/planning/month/mocks/mockPlanningMonthTableData';
import type { MonthlyPlanningRow } from './MonthlyPlanningRow';
import { AbcCategory } from './AbcCategory';

// TODO: вернуть когда будет готов бэк
// const EMPTY_DATA: never[] = [];

export const useMonthlyPlanningData = (
  revalidationFlag: boolean,
  filters: MonthlyPlanningFilters,
  workspaceId: number | undefined,
  sorting: SortingState,
) => {
  const queryClient = useQueryClient();
  const { data, isLoading, error } = useMonthlyPlanningQuery(
    workspaceId,
    filters,
    sorting,
  );

  useEffect(() => {
    if (revalidationFlag && workspaceId) {
      queryClient.invalidateQueries({
        queryKey: monthlyPlanningQueryKeys.list(workspaceId, filters, sorting),
      });
    }
  }, [revalidationFlag, workspaceId, filters, sorting, queryClient]);

  // TODO: вернуть когда будет готов бэк

  /*  const monthlyPlanningData = useMemo(
    () => data?.data ?? EMPTY_DATA,
    [data?.data],
  );*/
  const monthlyPlanningData = useMemo(() => {
    return mockPlanningMonthTableData.map((row) => ({
      ...row,
      abc_category: row.abc_category as AbcCategory,
    })) as MonthlyPlanningRow[];
  }, []);

  return {
    monthlyPlanningData,
    isLoading,
    totalData: data?.pagination?.total ?? data?.data?.length ?? 0,
    error: error ?? null,
  };
};
