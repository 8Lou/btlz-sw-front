'use client';

import GearSixIcon from '@/public/images/icons/Gear.SixIcon';
import Button from '@/shared/ui/button/Button';
import Popover from '@/shared/ui/popover/PopoverWithTrigger';
import { RowData, Table } from '@tanstack/react-table';
import { useState } from 'react';
import ColumnsSettingsContent from './ColumnsSettingsContent';

interface Props<TRowData extends RowData> {
  table: Table<TRowData>;
}

const ColumnVisibilitySettings = <TRowData extends RowData>({ table }: Props<TRowData>) => {
  const [isSettingsVisible, setIsSettingsVisible] = useState(false);

  const handleOpen = () => setIsSettingsVisible(true);
  const handleClose = () => setIsSettingsVisible(false);

  return (
    <Popover
      trigger="click"
      visible={isSettingsVisible}
      clickOutSideClb={handleClose}
      placement="bottom"
      content={<ColumnsSettingsContent<TRowData> table={table} onClose={handleClose} />}
    >
      <Button
        onClick={handleOpen}
        className={isSettingsVisible ? 'border-black' : ''}
        size="sm"
        variant="outline"
        leftIcon={<GearSixIcon width={14} height={16} />}
        aria-label="Настройки колонок"
      />
    </Popover>
  );
};

export default ColumnVisibilitySettings;
