'use client';

import type { Table } from '@tanstack/react-table';
import FilterIcon from '@/public/images/icons/FilterIcon';
import { ColumnVisibilitySettings } from '@/widgets/table/column-visibility';
import FilterPopover from '@/shared/ui/filter-popover/FilterPopover';
import type { MonthlyPlanningRow } from '../model/MonthlyPlanningRow';
import type { MonthlyPlanningFilters } from '../model/types';
import MonthlyPlanningFiltersPopover from './filters/MonthlyPlanningFiltersPopover';
import MonthPicker from './MonthPicker';
import WeeklyCalculationToggle from './WeeklyCalculationToggle';
import { useMonthlyPlanningFilters } from '../hooks/useMonthlyPlanningFilters';
import { useFilterFields } from '../hooks/useFilterFields';
import { getCurrentMonth } from '@/shared/utils/dateUtils';

const FILTER_ICON_SIZE = 14;
const FILTER_ICON_COLOR = '#4B5675';

interface MonthlyPlanningHeaderProps {
  table: Table<MonthlyPlanningRow>;
  filters: MonthlyPlanningFilters;
  setFilters: React.Dispatch<React.SetStateAction<MonthlyPlanningFilters>>;
  allDataLength?: number;
  curDataLength?: number;
  onEditClick?: () => void;
}

export default function MonthlyPlanningHeader({
  table,
  filters,
  setFilters,
  allDataLength,
  curDataLength,
}: MonthlyPlanningHeaderProps) {
  const filterFields = useFilterFields(table);
  const {
    handleUpdateFilter,
    handleResetFilters,
    handleMonthChange,
    handleWeeklyCalculationToggle,
    handleWeeklyCalculationClick,
  } = useMonthlyPlanningFilters({ setFilters });

  const currentMonth = Number(filters.month) || getCurrentMonth();

  return (
    <div className="py-2 px-4 flex items-center justify-between border-b border-b-gray-600 row">
      <div className="flex items-center gap-4 flex-row">
        <FilterPopover
          placement="bottomLeft"
          buttonVariant="outline"
          buttonSize="sm"
          buttonClassName="flex items-center gap-2"
          iconLeft={<FilterIcon width={FILTER_ICON_SIZE} height={FILTER_ICON_SIZE} color={FILTER_ICON_COLOR} />}
          content={
            <MonthlyPlanningFiltersPopover
              filters={filters}
              filterFields={filterFields}
              allDataLength={allDataLength}
              curDataLength={curDataLength}
              onUpdateFilter={handleUpdateFilter}
              onResetFilters={handleResetFilters}
            />
          }
        />
        <ColumnVisibilitySettings table={table} />

        <MonthPicker month={currentMonth} onMonthChange={handleMonthChange} />

        <WeeklyCalculationToggle
          checked={!!filters.isWeeklyCalculation}
          onToggle={handleWeeklyCalculationToggle}
          onClick={handleWeeklyCalculationClick}
        />
      </div>
    </div>
  );
}

