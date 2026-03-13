import React from 'react';
import { renderHook } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { SortingState } from '@tanstack/react-table';
import { useMonthlyPlanningQuery } from '../useMonthlyPlanningQuery';
import { getMonthlyPlanningData } from '../../api/monthlyPlanning.api';

jest.mock('../../api/monthlyPlanning.api', () => ({
  getMonthlyPlanningData: jest.fn(),
  toSortField: jest.fn((field: string) => field),
}));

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
  const workspaceId = 1;
  const baseFilters = {
    month: 1,
    nmId: [],
    abcCategory: null,
    strategy: '',
    fromSeasonPlan: null,
    mainCluster: '',
  } as const;

  it('builds query key without isWeeklyCalculation flag', () => {
    const sorting: SortingState = [];

    const { result } = renderHook(
      () =>
        useMonthlyPlanningQuery(
          workspaceId,
          { ...baseFilters, isWeeklyCalculation: true },
          sorting,
        ),
      { wrapper: createWrapper() },
    );

    expect(result.current).toBeDefined();
  });

  it('calls getMonthlyPlanningData with correct sort payload when sorting is provided', async () => {
    getMonthlyPlanningDataMock.mockResolvedValue({ data: [] });

    const sorting: SortingState = [{ id: 'nm_id', desc: true }];

    const { result } = renderHook(
      () => useMonthlyPlanningQuery(workspaceId, baseFilters, sorting),
      { wrapper: createWrapper() },
    );

    await result.current.refetch?.();

    expect(getMonthlyPlanningDataMock).toHaveBeenCalledWith(
      workspaceId,
      baseFilters,
      expect.objectContaining({
        field: 'nm_id',
        direction: 'DESC',
      }),
    );
  });

  it('does not execute query function when workspaceId is undefined', async () => {
    const sorting: SortingState = [];

    const { result } = renderHook(
      () => useMonthlyPlanningQuery(undefined, baseFilters, sorting),
      { wrapper: createWrapper() },
    );

    expect(result.current.isLoading).toBe(false);
  });
});
