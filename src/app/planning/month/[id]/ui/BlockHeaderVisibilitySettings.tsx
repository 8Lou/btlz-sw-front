'use client';

import GearSixIcon from '@/public/images/icons/Gear.SixIcon';
import Button from '@/shared/ui/button/Button';
import Checkbox from '@/shared/ui/checkbox/Checkbox';
import Input from '@/shared/ui/input/Input';
import SearchIcon from '@/public/images/icons/SearchIcon';
import Popover from '@/shared/ui/popover/PopoverWithTrigger';
import { searchAny } from '@/shared/utils/searchUtils';
import { Column, RowData, Table } from '@tanstack/react-table';
import clsx from 'clsx';
import { useMemo, useState } from 'react';

function getHeaderLabel<TRowData>(column: Column<TRowData, unknown>): string {
  const meta = column.columnDef.meta;
  if (meta?.headerLabel) return meta.headerLabel;
  const h = column.columnDef.header;
  if (typeof h === 'string') return h;
  return column.id ?? '';
}

interface BlockHeaderVisibilitySettingsProps<TRowData extends RowData> {
  table: Table<TRowData>;
}

function getIsVisible<TRowData>(column: Column<TRowData, unknown>): boolean {
  if (column.columns.length) {
    return column.columns.some((c) => c.getIsVisible());
  }
  return column.getIsVisible();
}

function handleToggleVisibility<TRowData>(
  column: Column<TRowData, unknown>,
  value?: boolean
): void {
  if (column.columns.length) {
    const newValue = value !== undefined ? value : !getIsVisible(column);
    column.toggleVisibility(newValue);
    column.columns.forEach((c) => handleToggleVisibility(c, newValue));
  } else {
    column.toggleVisibility(value);
  }
}

export default function BlockHeaderVisibilitySettings<TRowData extends RowData>({
  table,
}: BlockHeaderVisibilitySettingsProps<TRowData>) {
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [searchCols, setSearchCol] = useState('');

  const allHeaderColumns = useMemo(() =>
    table.getAllColumns().filter((column) => {
      const meta = column.columnDef.meta as { isSeparator?: boolean; blockId?: string } | undefined;
      if (meta?.isSeparator) return false;
      if (column.id.startsWith('section_')) return false;
      if (column.id === 'nm_id') return false;
      const label = getHeaderLabel(column);
      if (!label || label.trim() === '') return false;
      return !!meta?.blockId;
    }),
  [table]);

  const filteredCols = useMemo(
    () =>
      allHeaderColumns.filter((column) =>
        searchAny(searchCols, [
          getHeaderLabel(column),
          column.parent?.columnDef.header as string,
        ])
      ),
    [allHeaderColumns, searchCols]
  );

  const handleSelectAll = () => {
    table.toggleAllColumnsVisible(true);
  };

  const handleReset = () => {
    table.toggleAllColumnsVisible(false);
  };

  return (
    <Popover
      trigger="click"
      visible={settingsVisible}
      clickOutSideClb={() => setSettingsVisible(false)}
      placement="bottom"
      content={
        <div className="p-2 w-81">
          <div className="relative mb-2">
            <Input
              size="sm"
              placeholder="Поиск столбцов"
              prefixIcon={<SearchIcon width={16} height={16} />}
              onChange={(e) => setSearchCol(e.target.value)}
            />
          </div>
          <div className="absolute left-0 w-full border border-gray-200" />
          <div className="-mx-2 px-2 py-2 h-80 overflow-y-auto">
            {filteredCols.map((column, i) => (
              <div
                className={clsx('cursor-pointer h-10 flex items-center border-gray-400', {
                  'border-l': column.depth === 1,
                  'mt-6': column.columns.length > 0,
                })}
                style={{
                  paddingLeft: column.depth * 12,
                  marginLeft: column.depth * 12,
                }}
                key={`${column.id}-${i}`}
                onClick={() => handleToggleVisibility(column)}
              >
                <div className="mx-2.5">
                  <Checkbox
                    size="sm"
                    checked={getIsVisible(column)}
                    onChange={() => handleToggleVisibility(column)}
                  />
                </div>
                <div>{getHeaderLabel(column)}</div>
              </div>
            ))}
          </div>
          <div className="absolute left-0 w-full border border-gray-200" />
          <div className="flex items-center gap-2 justify-between px-3 py-2.5">
            <Button size="sm" variant="primary" onClick={handleSelectAll} className="w-37">
              Выбрать все
            </Button>
            <Button size="sm" variant="outline" onClick={handleReset} className="w-37">
              Сбросить все
            </Button>
          </div>
        </div>
      }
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
