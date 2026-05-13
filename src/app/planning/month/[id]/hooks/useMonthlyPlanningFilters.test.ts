import { renderHook, act } from '@testing-library/react';
import { useState } from 'react';
import { useMonthlyPlanningFilters } from './useMonthlyPlanningFilters';
import type { MonthlyPlanningFilters } from '../model/types';

const useFiltersWithState = (initialFilters?: Partial<MonthlyPlanningFilters>) => {
  const [filters, setFilters] = useState<MonthlyPlanningFilters>({
    month: 1,
    nmId: ['1'],
    abcCategory: 'A',
    strategy: 'S1',
    fromSeasonPlan: true,
    mainCluster: 'C1',
    ...initialFilters,
  });
  const handlers = useMonthlyPlanningFilters({ setFilters });

  return { filters, ...handlers };
};

describe('useMonthlyPlanningFilters', () => {
  it('handleUpdateFilter updates single filter', () => {
    const { result } = renderHook(() => useFiltersWithState());

    act(() => {
      result.current.handleUpdateFilter('abcCategory', 'B');
    });

    expect(result.current.filters.abcCategory).toBe('B');
  });

  it('handleUpdateFilter updates nmId array', () => {
    const { result } = renderHook(() => useFiltersWithState());

    act(() => {
      result.current.handleUpdateFilter('nmId', ['1', '2', '3']);
    });

    expect(result.current.filters.nmId).toEqual(['1', '2', '3']);
  });

  it('handleResetFilters resets to defaults', () => {
    const { result } = renderHook(() => useFiltersWithState());

    act(() => {
      result.current.handleResetFilters();
    });

    expect(result.current.filters.nmId).toEqual([]);
    expect(result.current.filters.abcCategory).toBeNull();
    expect(result.current.filters.strategy).toBe('');
    expect(result.current.filters.fromSeasonPlan).toBeNull();
    expect(result.current.filters.mainCluster).toBe('');
  });

  it('handleMonthChange updates month from Date', () => {
    const { result } = renderHook(() => useFiltersWithState());

    act(() => {
      result.current.handleMonthChange(new Date(2025, 5, 15));
    });

    expect(result.current.filters.month).toBe(6);
    expect(result.current.filters.year).toBe(2025);
  });

  it('handleMonthChange ignores null date', () => {
    const { result } = renderHook(() => useFiltersWithState());
    const before = result.current.filters.month;

    act(() => {
      result.current.handleMonthChange(null);
    });

    expect(result.current.filters.month).toBe(before);
  });

  it('handleWeeklyCalculationToggle sets isWeeklyCalculation', () => {
    const { result } = renderHook(() => useFiltersWithState());

    act(() => {
      result.current.handleWeeklyCalculationToggle(true);
    });

    expect(result.current.filters.isWeeklyCalculation).toBe(true);

    act(() => {
      result.current.handleWeeklyCalculationToggle(false);
    });

    expect(result.current.filters.isWeeklyCalculation).toBe(false);
  });

  it('handleWeeklyCalculationClick toggles isWeeklyCalculation', () => {
    const { result } = renderHook(() => useFiltersWithState({ isWeeklyCalculation: false }));

    act(() => {
      result.current.handleWeeklyCalculationClick();
    });
    expect(result.current.filters.isWeeklyCalculation).toBe(true);

    act(() => {
      result.current.handleWeeklyCalculationClick();
    });
    expect(result.current.filters.isWeeklyCalculation).toBe(false);
  });
});
