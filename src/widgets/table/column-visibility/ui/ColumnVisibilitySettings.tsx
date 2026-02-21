'use client';

import GearSixIcon from '@/public/images/icons/Gear.SixIcon';
import Button from '@/shared/ui/button/Button';
import Popover from '@/shared/ui/popover/PopoverWithTrigger';
import { RowData, Table } from '@tanstack/react-table';
import clsx from 'clsx';
import { useState } from 'react';
import ColumnsSettingsContent from './ColumnsSettingsContent';

function ColumnVisibilitySettings<TRowData extends RowData>({ table }: { table: Table<TRowData> }) {
  const [settingsVisible, setSettingsVisible] = useState<boolean>(false);
  return (
    <Popover
      trigger="click"
      visible={settingsVisible}
      clickOutSideClb={() => setSettingsVisible(false)}
      placement="bottom"
      content={<ColumnsSettingsContent<TRowData> table={table} />}
    >
      <Button
        onClick={() => setSettingsVisible(true)}
        className={settingsVisible ? 'border-black' : ''}
        size="sm"
        variant="outline"
        leftIcon={<GearSixIcon width={14} height={16} />}
        aria-label="Настройки колонок"
      />
    </Popover>
  );
}

export default ColumnVisibilitySettings;
