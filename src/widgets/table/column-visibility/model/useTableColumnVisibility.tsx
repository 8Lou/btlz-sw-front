'use client';

import {
  ColumnDef,
  GroupColumnDef,
  RowData,
  Updater,
  VisibilityState,
} from '@tanstack/react-table';
import { useCallback, useEffect, useState } from 'react';

export type ColumnSettingsTableKey = 'unit' | 'rnp';

function getStorageKey(tableKey: string) {
  return `$column-settings-${tableKey}`;
}

function persistColumnVisibility(
  tableKey: ColumnSettingsTableKey,
  columnVisibility: VisibilityState,
) {
  if (typeof window === 'undefined') return;

  localStorage.setItem(getStorageKey(tableKey), JSON.stringify(columnVisibility));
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
  normalize?: (state: VisibilityState) => VisibilityState,
) {
  const resolveVisibility = useCallback(
    (state: VisibilityState) => (normalize ? normalize(state) : state),
    [normalize],
  );

  const getDefaultVisibility = useCallback(
    () => resolveVisibility(getAllColumnsVisibility(columnDefs)),
    [columnDefs, resolveVisibility],
  );

  const getStoredVisibility = useCallback(() => {
    const stored = getStorageData(tableKey);

    return stored ? resolveVisibility(stored) : getDefaultVisibility();
  }, [tableKey, getDefaultVisibility, resolveVisibility]);

  const [columnVisibility, setRawColumnVisibility] =
    useState<VisibilityState>(getStoredVisibility);

  useEffect(() => {
    setRawColumnVisibility(getStoredVisibility());
  }, [getStoredVisibility]);

  const setColumnVisibility = useCallback(
    (updater: Updater<VisibilityState>) => {
      setRawColumnVisibility((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        const resolved = resolveVisibility(next);

        persistColumnVisibility(tableKey, resolved);

        return resolved;
      });
    },
    [tableKey, resolveVisibility],
  );

  const resetColumnVisibility = useCallback(() => {
    const resolved = getDefaultVisibility();

    persistColumnVisibility(tableKey, resolved);
    setRawColumnVisibility(resolved);
  }, [tableKey, getDefaultVisibility]);

  return [columnVisibility, setColumnVisibility, resetColumnVisibility] as const;
}
