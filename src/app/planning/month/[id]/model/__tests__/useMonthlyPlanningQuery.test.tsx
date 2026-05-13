import React from 'react';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  monthlyPlanningQueryKeys,
  removePlannedSkusFromCache,
  useMonthlyPlanningQuery,
  MONTHLY_PLANNING_PAGE_SIZE,
} from '../useMonthlyPlanningQuery';
import type { MonthlyPlanningFilters } from '../types';
import { getMonthlyPlanningData } from '@/api';

jest.mock('@/api/wb-plan-month.api', () => {
  const actual =
    jest.requireActual<typeof import('@/api/wb-plan-month.api')>('@/api/wb-plan-month.api');

  return {
    ...actual,
    getMonthlyPlanningData: jest.fn(),
  };
});

const getMonthlyPlanningDataMock = getMonthlyPlanningData as jest.Mock;

const createWrapper = () => {
  const Wrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const queryClient = new QueryClient();

    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  };

  Wrapper.displayName = 'UseMonthlyPlanningQueryTestWrapper';

  return Wrapper;
};

describe('useMonthlyPlanningQuery', () => {
  beforeEach(() => {
    getMonthlyPlanningDataMock.mockResolvedValue({
      data: [],
      pagination: { page: 1, limit: 20, total: 0, totalPages: 0, hasNext: false },
    });
  });

  const workspaceId = 1;
  const baseFilters: MonthlyPlanningFilters = {
    month: 1,
    year: new Date().getFullYear(),
    nmId: [],
    abcCategory: null,
    strategy: '',
    fromSeasonPlan: null,
    mainCluster: '',
  };

  it('builds query when enabled with planned nm ids', () => {
    const { result } = renderHook(
      () =>
        useMonthlyPlanningQuery(
          workspaceId,
          { ...baseFilters, isWeeklyCalculation: true },
          [10, 20],
          true,
        ),
      { wrapper: createWrapper() },
    );

    expect(result.current).toBeDefined();
  });

  it('calls getMonthlyPlanningData with pagination params and no server sort', async () => {
    getMonthlyPlanningDataMock.mockResolvedValue({
      data: [],
      pagination: { page: 1, limit: 20, total: 0, totalPages: 0, hasNext: false },
    });

    renderHook(() => useMonthlyPlanningQuery(workspaceId, baseFilters, [1], true), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(getMonthlyPlanningDataMock).toHaveBeenCalledWith(
        workspaceId,
        baseFilters,
        [1],
        null,
        1,
        MONTHLY_PLANNING_PAGE_SIZE,
      );
    });
  });

  it('does not execute query function when workspaceId is undefined', () => {
    const { result } = renderHook(
      () => useMonthlyPlanningQuery(undefined, baseFilters, [1], true),
      {
        wrapper: createWrapper(),
      },
    );

    expect(result.current.isLoading).toBe(false);
  });
});

describe('removePlannedSkusFromCache', () => {
  it('removes nmIds from cached planned-skus', () => {
    const queryClient = new QueryClient();
    const workspaceId = 5;
    const month = 3;
    const year = 2026;
    const key = monthlyPlanningQueryKeys.plannedSkus(workspaceId, month, year);

    queryClient.setQueryData(key, { nmIds: [10, 20, 30] });

    removePlannedSkusFromCache(queryClient, {
      workspaceId,
      month,
      year,
      removedNmIds: [20],
    });

    expect(queryClient.getQueryData(key)).toEqual({ nmIds: [10, 30] });
  });

  it('no-ops when cache is empty', () => {
    const queryClient = new QueryClient();
    const workspaceId = 1;
    const month = 1;
    const year = 2026;
    const key = monthlyPlanningQueryKeys.plannedSkus(workspaceId, month, year);

    removePlannedSkusFromCache(queryClient, {
      workspaceId,
      month,
      year,
      removedNmIds: [99],
    });

    expect(queryClient.getQueryData(key)).toBeUndefined();
  });
});
