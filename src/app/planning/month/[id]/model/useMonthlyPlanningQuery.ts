'use client';

import { useQuery } from '@tanstack/react-query';
import { getMonthlyPlanningData } from '../api/monthlyPlanning.api';
import { MonthlyPlanningFilters, MonthlyPlanningResponse } from './types';

export const monthlyPlanningQueryKeys = {
  all: ['monthly-planning'] as const,
  lists: () => [...monthlyPlanningQueryKeys.all, 'list'] as const,
  list: (workspaceId: number, filters?: MonthlyPlanningFilters) =>
    [...monthlyPlanningQueryKeys.lists(), workspaceId, filters] as const,
};

export const useMonthlyPlanningQuery = (
  workspaceId: number | undefined,
  filters: MonthlyPlanningFilters,
) => {
  return useQuery<MonthlyPlanningResponse>({
    queryKey: monthlyPlanningQueryKeys.list(workspaceId || 0, filters),
    queryFn: async () => {
      if (!workspaceId) {
        throw new Error('Workspace ID is required');
      }
      return getMonthlyPlanningData(workspaceId, filters);
    },
    enabled: !!workspaceId,
    staleTime: 5 * 60 * 1000,
  });
};
