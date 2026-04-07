'use client';
import type { SortingState } from '@tanstack/react-table';
import { useMemo } from 'react';
import { MonthlyPlanningFilters } from './types';
import { useMonthlyPlanningQuery } from './useMonthlyPlanningQuery';

const EMPTY_DATA: never[] = [];

export const useMonthlyPlanningData = (
  filters: MonthlyPlanningFilters,
  workspaceId: number | undefined,
  sorting: SortingState,
) => {
  const { data, isLoading, error, isPlaceholderData } = useMonthlyPlanningQuery(
    workspaceId,
    filters,
    sorting,
  );

  const monthlyPlanningData = useMemo(() => data?.data ?? EMPTY_DATA, [data?.data]);

  const totals = data?.totals;

  return {
    monthlyPlanningData,
    totals,
    isLoading,
    isPlaceholderData,
    totalData: data?.pagination?.total ?? data?.data?.length ?? 0,
    error: error ?? null,
  };
};
