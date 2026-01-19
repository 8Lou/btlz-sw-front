import SecondFilterIcon from '@/public/images/icons/SecondFilterIcon';
import Button from '@/shared/ui/button/Button';
import Popover from '@/shared/ui/popover/PopoverWithTrigger';
import clsx from 'clsx';
import { useState } from 'react';
import type { filterFields, frontFilters } from '../../model';
import UnitFiltersPopover from './UnitFiltersPopover';

export const UnitFilterSettings = ({
  filters,
  filterFields,
  allDataLength,
  curDataLength,
  onUpdateFilter,
  onResetFilters,
}: {
  filters: frontFilters;
  filterFields: filterFields;
  allDataLength?: number;
  curDataLength?: number;
  onUpdateFilter: (key: keyof typeof filters, value: string | string[]) => void;
  onResetFilters: () => void;
}) => {
  const [filterVisible, setFilterVisible] = useState<boolean>(false);

  return (
    <Popover
      trigger="click"
      placement="bottom"
      visible={filterVisible}
      clickOutSideClb={() => setFilterVisible(false)}
      content={
        <UnitFiltersPopover
          filters={filters}
          filterFields={filterFields}
          allDataLength={allDataLength}
          curDataLength={curDataLength}
          onUpdateFilter={onUpdateFilter}
          onResetFilters={onResetFilters}
        />
      }
    >
      <Button
        onClick={() => setFilterVisible(true)}
        className={clsx('px-4! py-2!', { 'border-black!': filterVisible })}
        size="xxs"
        variant="outline"
      >
        <div className="mr-1">
          <SecondFilterIcon />
        </div>
        Фильтр
      </Button>
    </Popover>
  );
};

export default UnitFiltersPopover;
