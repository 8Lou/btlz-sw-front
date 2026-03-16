'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import {
  getMonthlyPlanningData,
  toSortField,
} from '@/app/planning/month/[id]/api/monthlyPlanning.api';
import {
  MonthlyPlanningFilters,
  MonthlyPlanningResponse,
} from '@/app/planning/month/[id]/model/types';
import type { SortingState } from '@tanstack/react-table';

export const monthlyPlanningQueryKeys = {
  all: ['monthly-planning'] as const,
  lists: () => [...monthlyPlanningQueryKeys.all, 'list'] as const,
  list: (workspaceId: number, filters?: MonthlyPlanningFilters, sort?: SortingState) =>
    [...monthlyPlanningQueryKeys.lists(), workspaceId, filters, sort] as const,
};

export const useMonthlyPlanningQuery = (
  workspaceId: number | undefined,
  filters: MonthlyPlanningFilters,
  sorting: SortingState,
) => {
  const sortPayload =
    sorting.length > 0
      ? {
          field: toSortField(sorting[0].id),
          direction: (sorting[0].desc ? 'DESC' : 'ASC') as 'ASC' | 'DESC',
        }
      : null;

  const {
    isWeeklyCalculation: _excluded,
    nmId: _nmId,
    abcCategory: _abc,
    strategy: _strategy,
    fromSeasonPlan: _season,
    mainCluster: _cluster,
    ...serverFilters
  } = filters;

  return useQuery<MonthlyPlanningResponse>({
    queryKey: monthlyPlanningQueryKeys.list(
      workspaceId || 0,
      serverFilters as MonthlyPlanningFilters,
      sorting,
    ),
    queryFn: async () => {
      if (!workspaceId) {
        throw new Error('Workspace ID is required');
      }
      return getMonthlyPlanningData(workspaceId, filters, sortPayload);
    },
    enabled: !!workspaceId,
    placeholderData: keepPreviousData,
  });
};
