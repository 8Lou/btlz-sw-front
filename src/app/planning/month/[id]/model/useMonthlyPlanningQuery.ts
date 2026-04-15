'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getMonthlyPlanningData, getPlannedSkus } from '@/api';
import {
  MonthlyPlanningFilters,
  MonthlyPlanningResponse,
} from '@/app/planning/month/[id]/model/types';

export const monthlyPlanningQueryKeys = {
  all: ['monthly-planning'] as const,
  lists: () => [...monthlyPlanningQueryKeys.all, 'list'] as const,
  plannedSkus: (workspaceId: number, month: number, year: number) =>
    [...monthlyPlanningQueryKeys.all, 'planned-skus', workspaceId, year, month] as const,
  list: (
    workspaceId: number,
    filters: MonthlyPlanningFilters | undefined,
    plannedNmIds: number[],
  ) => [...monthlyPlanningQueryKeys.lists(), workspaceId, filters, plannedNmIds] as const,
};

export const usePlannedSkusQuery = (
  workspaceId: number | undefined,
  filters: MonthlyPlanningFilters,
) => {
  const month = filters.month ?? new Date().getMonth() + 1;
  const year = filters.year ?? new Date().getFullYear();

  return useQuery({
    queryKey: monthlyPlanningQueryKeys.plannedSkus(workspaceId || 0, month, year),
    queryFn: async () => {
      if (!workspaceId) {
        throw new Error('Workspace ID is required');
      }
      return getPlannedSkus(workspaceId, month, year);
    },
    enabled: !!workspaceId,
    placeholderData: keepPreviousData,
  });
};

export const useMonthlyPlanningQuery = (
  workspaceId: number | undefined,
  filters: MonthlyPlanningFilters,
  plannedNmIds: number[],
  enabled: boolean,
) => {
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
      plannedNmIds,
    ),
    queryFn: async () => {
      if (!workspaceId) {
        throw new Error('Workspace ID is required');
      }
      return getMonthlyPlanningData(workspaceId, filters, plannedNmIds, null);
    },
    enabled: !!workspaceId && enabled,
    placeholderData: keepPreviousData,
  });
};
