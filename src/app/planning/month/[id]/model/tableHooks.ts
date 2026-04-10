'use client';
import type { SortingState } from '@tanstack/react-table';
import { useMemo } from 'react';
import { MonthlyPlanningFilters } from './types';
import { useMonthlyPlanningQuery, usePlannedSkusQuery } from './useMonthlyPlanningQuery';

const EMPTY_DATA: never[] = [];

export const useMonthlyPlanningData = (
  filters: MonthlyPlanningFilters,
  workspaceId: number | undefined,
  sorting: SortingState,
) => {
  const {
    data: plannedSkusData,
    isLoading: isPlannedSkusLoading,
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
    error,
    isPlaceholderData,
  } = useMonthlyPlanningQuery(workspaceId, filters, sorting, plannedNmIds, shouldLoadData);

  const monthlyPlanningData = useMemo(() => {
    if (!shouldLoadData) return EMPTY_DATA;
    return data?.data ?? EMPTY_DATA;
  }, [data?.data, shouldLoadData]);

  const totals = shouldLoadData ? data?.totals : undefined;

  return {
    monthlyPlanningData,
    plannedNmIds,
    totals,
    isLoading: isPlannedSkusLoading || isDataLoading,
    isPlaceholderData: shouldLoadData ? isPlaceholderData : false,
    totalData: shouldLoadData ? (data?.pagination?.total ?? data?.data?.length ?? 0) : 0,
    error: plannedSkusError ?? error ?? null,
  };
};
