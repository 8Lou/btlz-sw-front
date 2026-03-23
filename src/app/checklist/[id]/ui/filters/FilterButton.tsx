import SecondFilterIcon from '@/public/images/icons/SecondFilterIcon';
import Button from '@/shared/ui/button/Button';
import Popover from '@/shared/ui/popover/PopoverWithTrigger';
import { useState } from 'react';
import { FilterPopover } from './FilterPopover';

export const FilterButton = () => {
  const [filterVisible, setFilterVisible] = useState<boolean>(false);

  return (
    <Popover
      trigger="click"
      placement="bottom"
      visible={filterVisible}
      clickOutSideClb={() => setFilterVisible(false)}
      content={<FilterPopover />}
    >
      <Button
        onClick={() => setFilterVisible(true)}
        className="!p-2.25"
        size="sm"
        variant="outline"
      >
        <SecondFilterIcon />
      </Button>
    </Popover>
  );
};

export default FilterButton;
