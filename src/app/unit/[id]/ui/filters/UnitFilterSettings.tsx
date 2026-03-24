import SecondFilterIcon from '@/public/images/icons/SecondFilterIcon';
import Button from '@/shared/ui/button/Button';
import Popover from '@/shared/ui/popover/PopoverWithTrigger';
import { useState } from 'react';
import type { filterFields, frontFilters } from '../../model';
import UnitFiltersPopover from './UnitFiltersPopover';

export const UnitFilterSettings = ({
  filters,
  filterFields,
  isLoading,
  allDataLength,
  curDataLength,
  onUpdateFilter,
  onResetFilters,
}: {
  filters: frontFilters;
  filterFields: filterFields;
  isLoading?: boolean;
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
          isLoading={isLoading}
          allDataLength={allDataLength}
          curDataLength={curDataLength}
          onUpdateFilter={onUpdateFilter}
          onResetFilters={onResetFilters}
        />
      }
    >
      <Button
        onClick={() => setFilterVisible(true)}
        className={filterVisible ? 'border-black' : ''}
        size="sm"
        variant="outline"
        leftIcon={<SecondFilterIcon />}
        disabled={isLoading}
      >
        Фильтр
      </Button>
    </Popover>
  );
};

export default UnitFiltersPopover;
