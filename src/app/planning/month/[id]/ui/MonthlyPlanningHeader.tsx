'use client';

import { useCallback, useState } from 'react';
import type { Table } from '@tanstack/react-table';
import PlusIcon from '@/icons/PlusIcon';
import FilterIcon from '@/public/images/icons/FilterIcon';
import BlockHeaderVisibilitySettings from './BlockHeaderVisibilitySettings';
import { FilterPopoverTrigger, FilterPopoverContent } from '@/shared/ui/filter-popover';
import type { FilterPopoverRenderContext } from '@/shared/ui/filter-popover/FilterPopoverTrigger';
import type { ComponentProps } from 'react';
import type { MonthlyPlanningRow } from '../model/MonthlyPlanningRow';
import type { MonthlyPlanningFilters } from '../model/types';
import MonthPicker from './MonthPicker';
import WeeklyCalculationToggle from './WeeklyCalculationToggle';
import { useMonthlyPlanningFilters } from '../hooks/useMonthlyPlanningFilters';
import { getCurrentMonth } from '@/shared/utils/dateUtils';

type FilterContentProps = ComponentProps<typeof FilterPopoverContent>;

interface MonthlyPlanningHeaderProps {
  table: Table<MonthlyPlanningRow>;
  filters: MonthlyPlanningFilters;
  setFilters: React.Dispatch<React.SetStateAction<MonthlyPlanningFilters>>;
  filterProps: Omit<FilterContentProps, 'onApply' | 'onReset'>;
  onFilterApply: (ctx: FilterPopoverRenderContext) => void;
  onFilterReset: (ctx: FilterPopoverRenderContext) => void;
  addSkuFilterProps: Omit<FilterContentProps, 'onApply' | 'onReset'>;
  isAddSkuModalOpen?: boolean;
  onAddSkuModalOpenChange?: (open: boolean) => void;
  onAddSkuApply: (ctx: FilterPopoverRenderContext) => void | Promise<void>;
  onAddSkuReset: (ctx: FilterPopoverRenderContext) => void;
}

const MonthlyPlanningHeader = ({
  table,
  filters,
  setFilters,
  filterProps,
  onFilterApply,
  onFilterReset,
  addSkuFilterProps,
  isAddSkuModalOpen = false,
  onAddSkuModalOpenChange,
  onAddSkuApply,
  onAddSkuReset,
}: MonthlyPlanningHeaderProps) => {
  const { handleMonthChange, handleWeeklyCalculationToggle, handleWeeklyCalculationClick } =
    useMonthlyPlanningFilters({ setFilters });

  const [filterOpen, setFilterOpen] = useState(false);

  const handleWeeklyToggle = useCallback(
    (checked: boolean) => {
      handleWeeklyCalculationToggle(checked);
    },
    [handleWeeklyCalculationToggle],
  );

  const currentMonth = Number(filters.month) || getCurrentMonth();

  return (
    <div className="py-3 px-4 flex items-center justify-between border-b border-b-gray-600 row">
      <div className="flex items-center gap-8 flex-row">
        <FilterPopoverTrigger
          placement="bottomLeft"
          open={isAddSkuModalOpen}
          onOpenChange={onAddSkuModalOpenChange}
          buttonVariant="primary"
          buttonSize="sm"
          buttonClassName="flex items-center gap-2 w-36.75"
          label="Добавить SKU"
          iconLeft={<PlusIcon />}
          content={(ctx) => (
            <FilterPopoverContent
              {...addSkuFilterProps}
              applyButtonLabel="Добавить"
              resetButtonLabel="Отмена"
              onApply={() => onAddSkuApply(ctx)}
              onReset={() => onAddSkuReset(ctx)}
            />
          )}
        />

        <FilterPopoverTrigger
          placement="bottomLeft"
          open={filterOpen}
          onOpenChange={setFilterOpen}
          buttonVariant="outline"
          buttonSize="sm"
          buttonClassName="flex items-center gap-2"
          iconLeft={<FilterIcon />}
          content={(ctx) => (
            <FilterPopoverContent
              {...filterProps}
              onApply={() => onFilterApply(ctx)}
              onReset={() => onFilterReset(ctx)}
            />
          )}
        />

        <BlockHeaderVisibilitySettings table={table} />

        <MonthPicker month={currentMonth} onMonthChange={handleMonthChange} />

        <WeeklyCalculationToggle
          checked={!!filters.isWeeklyCalculation}
          onToggle={handleWeeklyToggle}
          onClick={handleWeeklyCalculationClick}
        />
      </div>
    </div>
  );
};

export default MonthlyPlanningHeader;
