import React from 'react';
import { renderHook } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useMonthlyPlanningQuery } from '../useMonthlyPlanningQuery';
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
    getMonthlyPlanningDataMock.mockResolvedValue({ data: [] });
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

  it('calls getMonthlyPlanningData without server sort payload (sorting is client-side)', async () => {
    getMonthlyPlanningDataMock.mockResolvedValue({ data: [] });

    const { result } = renderHook(
      () => useMonthlyPlanningQuery(workspaceId, baseFilters, [1], true),
      { wrapper: createWrapper() },
    );

    await result.current.refetch?.();

    expect(getMonthlyPlanningDataMock).toHaveBeenCalledWith(workspaceId, baseFilters, [1], null);
  });

  it('does not execute query function when workspaceId is undefined', async () => {
    const { result } = renderHook(
      () => useMonthlyPlanningQuery(undefined, baseFilters, [1], true),
      {
        wrapper: createWrapper(),
      },
    );

    expect(result.current.isLoading).toBe(false);
  });
});
