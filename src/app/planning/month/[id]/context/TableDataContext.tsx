'use client';

import React, { createContext, useContext, useMemo } from 'react';
import type { MonthlyPlanningRow } from '../model/MonthlyPlanningRow';
import type { MonthlyPlanningFilters, MonthlyPlanningUpsertItem } from '../model/types';
import { StoreApi } from 'zustand';
import {
  EditableCellStore,
  useCreateEditableCellStore,
} from '@/shared/ui/table/cells/editable/useCreateEditableCellStore';

interface TableDataContextType {
  updateRowData: (nmId: number, updates: Partial<MonthlyPlanningRow>) => void;
  /** Очередь мутаций - следующая не стартует, пока не завершилась предыдущая */
  enqueuePlanningMutation: (fn: () => Promise<void>) => Promise<void>;
  onUpsertAndRefetch?: (items: Omit<MonthlyPlanningUpsertItem, 'date'>[]) => Promise<void>;
  /** Удалить SKU из плана месяца (строка и данные на бэке) */
  onRemoveSkuFromMonth?: (nmId: number) => Promise<void>;
  allProducts?: MonthlyPlanningRow[];
  setFilters?: React.Dispatch<React.SetStateAction<MonthlyPlanningFilters>>;
  filters?: MonthlyPlanningFilters;
  editableCellStore: StoreApi<EditableCellStore<MonthlyPlanningRow, number | null>>;
}

const TableDataContext = createContext<TableDataContextType | null>(null);

interface TableDataProps {
  children: React.ReactNode;
  updateRowData: (nmId: number, updates: Partial<MonthlyPlanningRow>) => void;
  enqueuePlanningMutation: (fn: () => Promise<void>) => Promise<void>;
  onUpsertAndRefetch?: (items: Omit<MonthlyPlanningUpsertItem, 'date'>[]) => Promise<void>;
  onRemoveSkuFromMonth?: (nmId: number) => Promise<void>;
  allProducts?: MonthlyPlanningRow[];
  setFilters?: React.Dispatch<React.SetStateAction<MonthlyPlanningFilters>>;
  filters?: MonthlyPlanningFilters;
}

export const TableDataProvider = ({
  children,
  updateRowData,
  enqueuePlanningMutation,
  onUpsertAndRefetch,
  onRemoveSkuFromMonth,
  allProducts,
  setFilters,
  filters,
}: TableDataProps) => {
  const editableCellStore = useCreateEditableCellStore<MonthlyPlanningRow, number | null>();

  const value = useMemo(
    () => ({
      updateRowData,
      enqueuePlanningMutation,
      onUpsertAndRefetch,
      onRemoveSkuFromMonth,
      allProducts,
      setFilters,
      filters,
      editableCellStore,
    }),
    [
      updateRowData,
      enqueuePlanningMutation,
      onUpsertAndRefetch,
      onRemoveSkuFromMonth,
      allProducts,
      setFilters,
      filters,
      editableCellStore,
    ],
  );

  return <TableDataContext.Provider value={value}>{children}</TableDataContext.Provider>;
}

export function useTableData() {
  const context = useContext(TableDataContext);

  if (!context) {
    throw new Error('useTableData must be used within TableDataProvider');
  }

  return context;
}
