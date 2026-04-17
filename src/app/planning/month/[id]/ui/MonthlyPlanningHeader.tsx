'use client';

import { useCallback, useState } from 'react';
import clsx from 'clsx';
import type { Table } from '@tanstack/react-table';
import PlusIcon from '@/icons/PlusIcon';
import FilterIcon from '@/public/images/icons/FilterIcon';
import BlockHeaderVisibilitySettings from './BlockHeaderVisibilitySettings';
import { FilterPopoverTrigger, FilterPopoverContent } from '@/shared/ui/filter-popover';
import type { FilterPopoverRenderContext } from '@/shared/ui/filter-popover/FilterPopoverTrigger';
import type { ComponentProps, CSSProperties } from 'react';
import type { MonthlyPlanningRow } from '../model/MonthlyPlanningRow';
import type { MonthlyPlanningFilters } from '../model/types';
import MonthPicker from './MonthPicker';
import WeeklyCalculationToggle from './WeeklyCalculationToggle';
import { useMonthlyPlanningFilters } from '../hooks/useMonthlyPlanningFilters';
import { getCurrentMonth } from '@/shared/utils/dateUtils';
import Popover from '@/shared/ui/popover/PopoverWithTriggerRoot';
import { MonthPlanDeleteConfirmPopoverContent } from './MonthPlanDeleteConfirmModal';

type FilterContentProps = ComponentProps<typeof FilterPopoverContent>;

const addSkuDeleteConfirmPopoverInnerStyle: CSSProperties = {
  borderRadius: 0,
  background: 'transparent',
  boxShadow: 'none',
};

const addSkuDeleteConfirmPortalSurfaceClass = clsx(
  'box-border! animate-none! rounded-lg! border! border-gray-300! bg-background!',
  '!min-w-50.5 !w-50.5',
);

export type AddSkuRemoveConfirmPopoverProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  isLoading: boolean;
  headerText?: string;
};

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
  addSkuRemoveConfirmPopover: AddSkuRemoveConfirmPopoverProps;
  /** Есть ли SKU в плане месяца — иначе фильтр по таблице недоступен */
  isProductFilterEnabled: boolean;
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
  addSkuRemoveConfirmPopover,
  isProductFilterEnabled,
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
  const currentYear = filters.year ?? new Date().getFullYear();

  const selectedFilteredProductCount = filters.nmId?.length ?? 0;
  const filterButtonLabel =
    selectedFilteredProductCount > 0 ? `Фильтр (${selectedFilteredProductCount})` : 'Фильтр';

  return (
    <div className="row flex items-center justify-between border-b border-b-gray-600 px-4 py-3">
      <div className="flex flex-row items-center gap-6">
        <div className="relative inline-grid grid-cols-1 grid-rows-1 place-items-center">
          <div
            className={clsx(
              'pointer-events-none col-start-1 row-start-1 z-10 flex min-h-9 w-36.75 max-w-36.75',
              'items-center justify-center',
            )}
          >
            <Popover
              trigger="click"
              placement="bottomLeft"
              offset={8}
              shiftY={495}
              shiftX={30}
              visible={addSkuRemoveConfirmPopover.open}
              onVisibleChange={addSkuRemoveConfirmPopover.onOpenChange}
              clickOutSideClb={addSkuRemoveConfirmPopover.onClose}
              zIndex={2100}
              portalClassName={addSkuDeleteConfirmPortalSurfaceClass}
              forceInnerStyles={addSkuDeleteConfirmPopoverInnerStyle}
              content={
                <MonthPlanDeleteConfirmPopoverContent
                  headerText={addSkuRemoveConfirmPopover.headerText ?? 'Удалить данные о товарах?'}
                  onClose={addSkuRemoveConfirmPopover.onClose}
                  onConfirm={addSkuRemoveConfirmPopover.onConfirm}
                  isLoading={addSkuRemoveConfirmPopover.isLoading}
                />
              }
            >
              <span className="block h-full min-h-9 w-full min-w-full shrink-0" aria-hidden />
            </Popover>
          </div>
          <div className="relative z-20 col-start-1 row-start-1 flex items-center">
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
          </div>
        </div>

        <FilterPopoverTrigger
          placement="bottomLeft"
          open={filterOpen}
          onOpenChange={setFilterOpen}
          disabled={!isProductFilterEnabled}
          buttonVariant="outline"
          buttonSize="sm"
          buttonClassName="flex items-center gap-2"
          label={filterButtonLabel}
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

        <MonthPicker month={currentMonth} year={currentYear} onMonthChange={handleMonthChange} />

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
