'use client';

import { ColumnName } from '@/components/baseTable/types';
import SearchIcon from '@/public/images/icons/SearchIcon';
import Button from '@/shared/ui/button/Button';
import Checkbox from '@/shared/ui/checkbox/Checkbox';
import Input from '@/shared/ui/input/Input';
import { Column, RowData, Table } from '@tanstack/react-table';
import clsx from 'clsx';
import { useMemo, useState } from 'react';

function searchAny(query: string, values: (string | undefined | unknown)[]): boolean {
  const q = query.toLowerCase();
  const valuesPrepared = values.filter((v) => v != undefined).map((v) => v?.toString().toLowerCase() ?? '');
  return valuesPrepared.some((v) => v.includes(q));
}

const ColumnsSettingsContent = <TRowData extends RowData>({
  table,
}: {
  table: Table<TRowData>;
}) => {
  table.getAllColumns();
  const allVisibleColumns = useMemo(() => {
    return table.getAllFlatColumns().filter((column) => !column.columnDef.meta?.isSeparator);
  }, [table]);

  const [searchCols, setSearchCol] = useState('');
  const [selectedColumns, setSelectedColumns] = useState<string[]>([]);

  const filteredCols = useMemo(() => {
    return allVisibleColumns.filter((column) => {
      return searchAny(searchCols, [
        column.parent?.columnDef.meta?.headerText ?? column.parent?.columnDef.header,
        column.columnDef.meta?.headerText ?? column.columnDef.header,
        ...column.columns.map((c) => c.columnDef.meta?.headerText ?? c.columnDef.header),
      ]);
    });
  }, [allVisibleColumns, searchCols]);

  const updateColumns = (str: ColumnName<TRowData>) => {
    const arr = [...selectedColumns];
    const index = arr.indexOf(str);
    if (index === -1) {
      arr.push(str);
    } else {
      arr.splice(index, 1);
    }
    setSelectedColumns(arr);
  };

  const handleReset = () => {
    table.toggleAllColumnsVisible(false);
  };

  const handleSelectAll = () => {
    table.toggleAllColumnsVisible(true);
  };

  function getIsVisible(column: Column<TRowData, unknown>): boolean {
    if (column.columns.length) {
      return column.columns.some((c) => c.getIsVisible());
    } else {
      return column.getIsVisible();
    }
  }

  function handleToggleVisibility(column: Column<TRowData, unknown>, value?: boolean): void {
    if (column.columns.length) {
      const newValue = value !== undefined ? value : !getIsVisible(column);
      column.toggleVisibility(newValue);
      column.columns.forEach((c) => handleToggleVisibility(c, newValue));
    } else {
      column.toggleVisibility(value);
    }
  }

  return (
    <div className="p-2 w-[325px]">
      <div className="relative mb-2">
        <Input
          size="sm"
          placeholder="Поиск столбцов"
          prefixIcon={<SearchIcon width={16} height={16} />}
          onChange={(e) => {
            setSearchCol(e.target.value);
          }}
        />
      </div>
      <div className="absolute left-0 w-full border border-[#F1F1F4]"></div>
      <div className="py-2 h-80 overflow-y-auto">
        {filteredCols.map((column, i) => {
          return (
            <div
              className={clsx('cursor-pointer h-10 flex items-center border-gray-400', {
                'border-l': column.depth === 1,
                'mt-6': column.columns.length,
              })}
              style={{ paddingLeft: column.depth * 12, marginLeft: column.depth * 12 }}
              key={`${column.id}-${i}`}
              onClick={() => {
                updateColumns(column.id as ColumnName<TRowData>);
              }}
            >
              <div className="mx-2.5">
                <Checkbox
                  size="sm"
                  checked={column.getIsVisible()}
                  onChange={() => handleToggleVisibility(column)}
                />
              </div>
              <div>{column.columnDef.meta?.headerText ?? column.columnDef.header?.toString()}</div>
            </div>
          );
        })}
      </div>
      <div className="absolute left-0 w-full border border-[#F1F1F4]"></div>
      <div className="flex items-center gap-2 justify-between px-3 py-2.5">
        <Button size="sm" variant="primary" onClick={handleSelectAll} className="w-37">
          Выбрать все
        </Button>
        <Button size="sm" variant="outline" onClick={handleReset} className="w-37">
          Сбросить все
        </Button>
      </div>
    </div>
  );
};

export default ColumnsSettingsContent;
