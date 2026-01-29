'use client';
import { useQueryClient } from '@tanstack/react-query';
import { MonthlyPlanningFilters } from './types';
import { monthlyPlanningQueryKeys } from './useMonthlyPlanningQuery';
import { useEffect } from 'react';
import { mockPlanningMonthTableData } from '@/app/planning/month/mocks/mockPlanningMonthTableData';
import type { MonthlyPlanningRow } from './MonthlyPlanningRow';

export const useMonthlyPlanningData = (
  revalidationFlag: boolean,
  filters: MonthlyPlanningFilters,
  workspaceId?: number,
) => {
  const queryClient = useQueryClient();
  //const { data, isLoading, error } = useMonthlyPlanningQuery(workspaceId, filters);

  useEffect(() => {
    if (revalidationFlag && workspaceId) {
      queryClient.invalidateQueries({
        queryKey: monthlyPlanningQueryKeys.list(workspaceId, filters),
      });
    }
  }, [revalidationFlag, workspaceId, filters, queryClient]);

  // TODO: restore when backend is ready
  // const monthlyPlanningData = data?.data || [];
  const monthlyPlanningData: MonthlyPlanningRow[] = mockPlanningMonthTableData as MonthlyPlanningRow[];

  return {
    monthlyPlanningData,
    // TODO: вернуть после привязки бека
    // isLoading: false,
    // totalData: data?.pagination?.total || data?.data?.length || 0,
    // error,
    isLoading: false,
    totalData: [],
    error: null,
  };
};
