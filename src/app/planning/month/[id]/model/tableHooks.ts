'use client';

import { useCallback, useMemo } from 'react';
import { MonthlyPlanningFilters } from './types';
import { useMonthlyPlanningQuery, usePlannedSkusQuery } from './useMonthlyPlanningQuery';
import type { MonthlyPlanningRow } from './MonthlyPlanningRow';

const EMPTY_DATA: never[] = [];

export const useMonthlyPlanningData = (
  filters: MonthlyPlanningFilters,
  workspaceId: number | undefined,
) => {
  const {
    data: plannedSkusData,
    isLoading: isPlannedSkusLoading,
    isFetching: isPlannedSkusFetching,
    error: plannedSkusError,
  } = usePlannedSkusQuery(workspaceId, filters);

  const plannedNmIds = useMemo<number[]>(
    () => plannedSkusData?.nmIds ?? [],
    [plannedSkusData?.nmIds],
  );

  const shouldLoadData = !!workspaceId && !isPlannedSkusLoading && plannedNmIds.length > 0;

  const {
    data,
    isLoading: isDataLoading,
    isFetching: isDataFetching,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    error,
    isPlaceholderData,
  } = useMonthlyPlanningQuery(workspaceId, filters, plannedNmIds, shouldLoadData);

  const monthlyPlanningData = useMemo<MonthlyPlanningRow[]>(() => {
    if (!shouldLoadData || !data) return EMPTY_DATA;

    return data.pages.flatMap((page) => page.data ?? []);
  }, [data, shouldLoadData]);

  const firstPage = data?.pages?.[0];
  const lastPage = data?.pages?.[data.pages.length - 1];
  const totals = shouldLoadData ? firstPage?.totals : undefined;
  const totalData = shouldLoadData
    ? (firstPage?.pagination?.total ?? lastPage?.pagination?.total ?? monthlyPlanningData.length)
    : 0;
  const hasMore = shouldLoadData && (hasNextPage ?? false);
  const isTableFetching = isPlannedSkusFetching || (isDataFetching && !isFetchingNextPage);

  const loadMore = useCallback(() => {
    if (!hasMore || isFetchingNextPage) return;

    void fetchNextPage();
  }, [hasMore, isFetchingNextPage, fetchNextPage]);

  return {
    monthlyPlanningData,
    plannedNmIds,
    totals,
    isLoading: isPlannedSkusLoading || isDataLoading || isTableFetching,
    isLoadingMore: isFetchingNextPage,
    isPlaceholderData: shouldLoadData ? isPlaceholderData : false,
    totalData,
    hasMore,
    loadMore,
    error: plannedSkusError ?? error ?? null,
  };
};
