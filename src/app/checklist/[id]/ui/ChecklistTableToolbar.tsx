'use client';

import ProductCard from '@/app/checklist/[id]/ui/product-card/ProductCard';
import { DayPicker } from '@/shared/ui/date-picker';
import { FilterPopoverTrigger, FilterPopoverContent } from '@/shared/ui/filter-popover';
import { FilterPopoverRenderContext } from '@/shared/ui/filter-popover/FilterPopoverTrigger';
import type { ComponentProps } from 'react';
import { useState } from 'react';

type FilterContentProps = ComponentProps<typeof FilterPopoverContent>;

interface Props {
  generalTitle: string;
  nmId: string | number;
  vendorCode: string;
  cabinetName: string;
  date: Date | null;
  onDateChange: (d: Date | null) => void;
  filterProps: Omit<FilterContentProps, 'onApply' | 'onReset'>;
  onFilterApply: () => void;
  onFilterReset: () => void;
}

export const ChecklistTableToolbar = ({
  generalTitle,
  nmId,
  vendorCode,
  cabinetName,
  date,
  onDateChange,
  filterProps,
  onFilterApply,
  onFilterReset,
}: Props) => {
  const [filterOpen, setFilterOpen] = useState(false);
  const handleFilterApply = (ctx: FilterPopoverRenderContext) => {
    onFilterApply();
    ctx?.close();
  };
  const handleFilterReset = (ctx: FilterPopoverRenderContext) => {
    onFilterReset();
    ctx?.close();
  };

  return (
    <div className="flex items-center gap-6 px-5 min-h-14 min-w-0 h-full w-full bg-white">
      <DayPicker date={date} onDateChange={onDateChange} minSelectablePastDays={93} />
      <FilterPopoverTrigger
        placement="bottom"
        shiftX={-30}
        open={filterOpen}
        onOpenChange={setFilterOpen}
        content={(ctx) => (
          <FilterPopoverContent
            {...filterProps}
            onApply={() => handleFilterApply(ctx)}
            onReset={() => handleFilterReset(ctx)}
          />
        )}
        trigger={
          <ProductCard
            title={generalTitle ?? ''}
            nmId={nmId ?? ''}
            vendorCode={vendorCode ?? ''}
            isOpen={filterOpen}
          />
        }
      />
      <div className="w-55 h-10 bg-primary-light py-3 px-4 text-md font-normal rounded-md truncate shrink-0">
        {cabinetName}
      </div>
      <div className="text-md text-gray-700 text-left font-medium line-clamp-2 min-w-0 max-w-65">
        {generalTitle}
      </div>
    </div>
  );
}
