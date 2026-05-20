'use client';

import SearchIcon from '@/public/images/icons/SearchIcon';
import Button from '@/shared/ui/button/Button';
import Checkbox from '@/shared/ui/checkbox/Checkbox';
import Input from '@/shared/ui/input/Input';
import { searchAny } from '@/shared/utils/searchUtils';
import { Column, RowData, Table } from '@tanstack/react-table';
import clsx from 'clsx';
import { ChangeEvent, useMemo, useState } from 'react';

type VisibilityMap = Record<string, boolean>;

const snapshotVisibility = <TRowData extends RowData>(
  cols: Column<TRowData, unknown>[],
): VisibilityMap => {
  const snapshot = Object.fromEntries(cols.map((col) => [col.id, col.getIsVisible()]));

  cols.forEach((col) => {
    if (!col.getCanHide()) {
      snapshot[col.id] = true;
    }
  });

  return snapshot;
};

const getSearchLabel = (col: {
  meta?: { headerLabel?: string; headerText?: string };
  header?: unknown;
}): string | undefined => {
  if (col.meta?.headerLabel) return col.meta.headerLabel;

  if (col.meta?.headerText) return col.meta.headerText;

  return typeof col.header === 'string' ? col.header : undefined;
};

interface Props<TRowData extends RowData> {
  table: Table<TRowData>;
  onClose?: () => void;
}

const ColumnsSettingsContent = <TRowData extends RowData>({ table, onClose }: Props<TRowData>) => {
  const allVisibleColumns = useMemo(
    () => table.getAllFlatColumns().filter((column) => !column.columnDef.meta?.isSeparator),
    [table],
  );

  const leafColumns = useMemo(
    () => allVisibleColumns.filter((col) => col.columns.length === 0),
    [allVisibleColumns],
  );

  const [searchCols, setSearchCols] = useState('');
  const [pendingVisibility, setPendingVisibility] = useState<VisibilityMap>(() =>
    snapshotVisibility(leafColumns),
  );

  const filteredCols = useMemo(
    () =>
      allVisibleColumns.filter((column) =>
        searchAny(searchCols, [
          column.parent && getSearchLabel(column.parent.columnDef),
          getSearchLabel(column.columnDef),
          ...column.columns.map((c) => getSearchLabel(c.columnDef)),
        ]),
      ),
    [allVisibleColumns, searchCols],
  );

  const getPendingIsVisible = (column: Column<TRowData, unknown>): boolean => {
    if (column.columns.length) return column.columns.some((c) => getPendingIsVisible(c));

    return pendingVisibility[column.id] ?? column.getIsVisible();
  };

  const isColumnLocked = (column: Column<TRowData, unknown>) => !column.getCanHide();

  const hideableLeafColumns = useMemo(
    () => leafColumns.filter((col) => col.getCanHide()),
    [leafColumns],
  );

  const handleTogglePending = (column: Column<TRowData, unknown>, value?: boolean): void => {
    if (column.columns.length) {
      const newValue = value !== undefined ? value : !getPendingIsVisible(column);

      column.columns.forEach((c) => handleTogglePending(c, newValue));
    } else if (column.getCanHide()) {
      setPendingVisibility((prev) => ({
        ...prev,
        [column.id]: value !== undefined ? value : !prev[column.id],
      }));
    }
  };

  const allSelected = hideableLeafColumns.every((col) => pendingVisibility[col.id]);
  const someSelected = hideableLeafColumns.some((col) => pendingVisibility[col.id]);

  const handleSearchChange = (e: ChangeEvent<HTMLInputElement>) => setSearchCols(e.target.value);

  const handleSelectAllToggle = () => {
    setPendingVisibility((prev) => {
      const next = { ...prev };

      hideableLeafColumns.forEach((col) => {
        next[col.id] = !allSelected;
      });

      leafColumns.forEach((col) => {
        if (!col.getCanHide()) {
          next[col.id] = true;
        }
      });

      return next;
    });
  };

  const handleApply = () => {
    leafColumns.forEach((col) => {
      const isVisible = col.getCanHide() ? pendingVisibility[col.id] : true;

      if (col.getIsVisible() !== isVisible) {
        col.toggleVisibility(isVisible);
      }
    });
    onClose?.();
  };

  const handleCancel = () => {
    setPendingVisibility(snapshotVisibility(leafColumns));
    onClose?.();
  };

  return (
    <div className="p-2 w-[325px]">
      <div className="relative mb-2">
        <Input
          size="sm"
          placeholder="Поиск столбцов"
          prefixIcon={<SearchIcon width={16} height={16} />}
          onChange={handleSearchChange}
        />
      </div>
      <div className="absolute left-0 w-full border-t border-gray-200"></div>
      <div className="py-2 h-80 overflow-y-auto">
        {filteredCols.map((column) => (
          <div
            className={clsx('h-10 flex items-center border-gray-400', {
              'border-l': column.depth === 1,
              'cursor-pointer': !isColumnLocked(column),
              'cursor-default': isColumnLocked(column),
            })}
            style={{ paddingLeft: column.depth * 12, marginLeft: column.depth * 12 }}
            key={column.id}
            onClick={() => {
              if (!isColumnLocked(column)) {
                handleTogglePending(column);
              }
            }}
          >
            <Checkbox
              size="sm"
              checked={getPendingIsVisible(column)}
              disabled={isColumnLocked(column)}
              variant={isColumnLocked(column) ? 'locked' : 'default'}
              onChange={() => handleTogglePending(column)}
              className="mx-2.5"
            />
            <span className={clsx(isColumnLocked(column) && 'text-gray-500')}>
              {getSearchLabel(column.columnDef) ?? column.id}
            </span>
          </div>
        ))}
      </div>
      <div className="absolute left-0 w-full border-t border-gray-200"></div>
      <div className="px-3 py-2">
        <div className="cursor-pointer h-10 flex items-center" onClick={handleSelectAllToggle}>
          <Checkbox
            size="sm"
            checked={allSelected}
            indeterminate={!allSelected && someSelected}
            onChange={handleSelectAllToggle}
            className="mr-2.5"
          />
          Выбрать все
        </div>
      </div>
      <div className="absolute left-0 w-full border-t border-gray-200"></div>
      <div className="px-3 py-3">
        <div className="flex items-center gap-2 justify-between">
          <Button size="sm" variant="primary" onClick={handleApply} className="w-37">
            Применить
          </Button>
          <Button size="sm" variant="outline" onClick={handleCancel} className="w-37">
            Отменить
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ColumnsSettingsContent;
