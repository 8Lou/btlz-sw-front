'use client';

import type { InfiniteData, QueryClient } from '@tanstack/react-query';
import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { getMonthlyPlanningData, getPlannedSkus } from '@/api';
import type { PlannedSkusResponse } from '@/api/model/wb-plan-month.types';
import {
  MonthlyPlanningFilters,
  MonthlyPlanningResponse,
} from '@/app/planning/month/[id]/model/types';

export const MONTHLY_PLANNING_PAGE_SIZE = 20;

export interface RemoveSkusFromCacheParams {
  workspaceId: number;
  month: number;
  year: number;
  removedNmIds: number[];
}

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

export function getMonthlyPlanningListQueryKey(
  workspaceId: number | undefined,
  filters: MonthlyPlanningFilters,
  plannedNmIds: number[],
) {
  const {
    isWeeklyCalculation: _isWeeklyCalculation,
    nmId: _nmId,
    abcCategory: _abcCategory,
    strategy: _strategy,
    fromSeasonPlan: _fromSeasonPlan,
    mainCluster: _mainCluster,
    ...listFilters
  } = filters;

  return monthlyPlanningQueryKeys.list(workspaceId || 0, listFilters, plannedNmIds);
}

export function removePlannedSkusFromCache(
  queryClient: QueryClient,
  params: RemoveSkusFromCacheParams,
) {
  const { workspaceId, month, year, removedNmIds } = params;

  if (removedNmIds.length === 0) return;

  const key = monthlyPlanningQueryKeys.plannedSkus(workspaceId, month, year);
  const removeSet = new Set(removedNmIds);

  queryClient.setQueryData<PlannedSkusResponse>(key, (prev) => {
    if (!prev?.nmIds?.length) return prev;

    const next = prev.nmIds.filter((id) => !removeSet.has(id));

    if (next.length === prev.nmIds.length) return prev;

    return { ...prev, nmIds: next };
  });
}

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
  const listQueryKey = getMonthlyPlanningListQueryKey(workspaceId, filters, plannedNmIds);

  return useInfiniteQuery<
    MonthlyPlanningResponse,
    Error,
    InfiniteData<MonthlyPlanningResponse, number>,
    typeof listQueryKey,
    number
  >({
    queryKey: listQueryKey,
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      if (!workspaceId) {
        throw new Error('Workspace ID is required');
      }

      return getMonthlyPlanningData(
        workspaceId,
        filters,
        plannedNmIds,
        null,
        pageParam,
        MONTHLY_PLANNING_PAGE_SIZE,
      );
    },
    getNextPageParam: (lastPage) => {
      const pagination = lastPage.pagination;

      if (!pagination) return undefined;

      return pagination.hasNext ? pagination.page + 1 : undefined;
    },
    enabled: !!workspaceId && enabled,
    placeholderData: keepPreviousData,
  });
};
