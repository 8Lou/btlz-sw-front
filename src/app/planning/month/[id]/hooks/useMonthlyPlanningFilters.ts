import { useCallback } from 'react';
import type { MonthlyPlanningFilters } from '../model/types';

const getDefaultFilters = (): Partial<MonthlyPlanningFilters> => ({
  nmId: [],
  abcCategory: null,
  strategy: '',
  fromSeasonPlan: null,
  mainCluster: '',
});

interface UseMonthlyPlanningFiltersProps {
  setFilters: React.Dispatch<React.SetStateAction<MonthlyPlanningFilters>>;
}

export const useMonthlyPlanningFilters = ({
  setFilters,
}: UseMonthlyPlanningFiltersProps) => {
  const handleUpdateFilter = useCallback(
    (key: keyof MonthlyPlanningFilters, value: string | string[]) => {
      setFilters((prev) => ({ ...prev, [key]: value }));
    },
    [setFilters],
  );

  const handleResetFilters = useCallback(() => {
    setFilters((prev) => ({ ...prev, ...getDefaultFilters() }));
  }, [setFilters]);

  const handleMonthChange = useCallback(
    (date: Date | null) => {
      if (!date) return;
      setFilters((prev) => ({ ...prev, month: date.getMonth() + 1 }));
    },
    [setFilters],
  );

  const handleWeeklyCalculationToggle = useCallback(
    (checked: boolean) => {
      setFilters((prev) => ({ ...prev, isWeeklyCalculation: checked }));
    },
    [setFilters],
  );

  const handleWeeklyCalculationClick = useCallback(() => {
    setFilters((prev) => ({ ...prev, isWeeklyCalculation: !prev.isWeeklyCalculation }));
  }, [setFilters]);

  return {
    handleUpdateFilter,
    handleResetFilters,
    handleMonthChange,
    handleWeeklyCalculationToggle,
    handleWeeklyCalculationClick,
  };
};
