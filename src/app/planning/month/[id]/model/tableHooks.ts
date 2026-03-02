'use client';
import { useQueryClient } from '@tanstack/react-query';
import type { SortingState } from '@tanstack/react-table';
import { useEffect, useMemo } from 'react';
import { MonthlyPlanningFilters } from './types';
import { monthlyPlanningQueryKeys } from './useMonthlyPlanningQuery';
import { useMonthlyPlanningQuery } from './useMonthlyPlanningQuery';

const EMPTY_DATA: never[] = [];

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

  const monthlyPlanningData = useMemo(
    () => data?.data ?? EMPTY_DATA,
    [data?.data],
  );

  const totals = data?.totals;

  return {
    monthlyPlanningData,
    totals,
    isLoading,
    totalData: data?.pagination?.total ?? data?.data?.length ?? 0,
    error: error ?? null,
  };
};
