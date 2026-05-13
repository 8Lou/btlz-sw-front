import { useCallback } from 'react';
import type { MonthlyPlanningFilters } from '../model/types';
import { MONTHLY_PLANNING_DEFAULT_PRODUCT_FILTERS } from '../utils/filterHelpers';

interface UseMonthlyPlanningFiltersProps {
  setFilters: React.Dispatch<React.SetStateAction<MonthlyPlanningFilters>>;
}

export const useMonthlyPlanningFilters = ({ setFilters }: UseMonthlyPlanningFiltersProps) => {
  const handleUpdateFilter = useCallback(
    (key: keyof MonthlyPlanningFilters, value: string | string[]) => {
      setFilters((prev) => ({ ...prev, [key]: value }));
    },
    [setFilters],
  );

  const handleResetFilters = useCallback(() => {
    setFilters((prev) => ({ ...prev, ...MONTHLY_PLANNING_DEFAULT_PRODUCT_FILTERS }));
  }, [setFilters]);

  const handleMonthChange = useCallback(
    (date: Date | null) => {
      if (!date) return;

      setFilters((prev) => ({
        ...prev,
        month: date.getMonth() + 1,
        year: date.getFullYear(),
      }));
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
