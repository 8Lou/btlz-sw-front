'use client';

import { ColumnDef, GroupColumnDef, RowData, VisibilityState } from '@tanstack/react-table';
import { useEffect, useState } from 'react';

export type ColumnSettingsTableKey = 'unit' | 'rnp';

function getStorageKey(tableKey: string) {
  return `$column-settings-${tableKey}`;
}

function getStorageData(tableKey: ColumnSettingsTableKey): VisibilityState | null {
  if (typeof window === 'undefined') return null;

  const value = localStorage.getItem(getStorageKey(tableKey));

  if (!value) {
    return null;
  }

  return JSON.parse(value);
}

function getAllColumnsVisibility<TRowData extends RowData>(
  columnDefs: ColumnDef<TRowData>[],
): VisibilityState {
  const res: VisibilityState = {};

  const processColumnDefs = <T,>(columnDefs: ColumnDef<T>[]) => {
    columnDefs.forEach((columnDef) => {
      if (columnDef.id) {
        res[columnDef.id] = true;
      }

      const nestedColumns = (columnDef as GroupColumnDef<unknown>).columns;

      if (nestedColumns) {
        processColumnDefs(nestedColumns);
      }
    });
  };

  processColumnDefs(columnDefs);

  return res;
}

export function useTableColumnsVisibility<TRowData extends RowData>(
  tableKey: ColumnSettingsTableKey,
  columnDefs: ColumnDef<TRowData>[],
) {
  const initialColumnVisibility = getStorageData(tableKey) ?? getAllColumnsVisibility(columnDefs);

  useEffect(() => {
    const updatedColumnVisibility = getStorageData(tableKey) ?? getAllColumnsVisibility(columnDefs);

    setColumnVisibility(updatedColumnVisibility);
  }, [tableKey, columnDefs]);

  const [columnVisibility, setColumnVisibility] =
    useState<VisibilityState>(initialColumnVisibility);

  const resetColumnVisibility = () => {
    const initialValue = getAllColumnsVisibility(columnDefs);

    setColumnVisibility(initialValue);
  };

  return [columnVisibility, setColumnVisibility, resetColumnVisibility] as const;
}
