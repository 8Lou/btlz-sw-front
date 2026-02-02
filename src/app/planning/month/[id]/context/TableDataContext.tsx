'use client';

import React, { createContext, useContext } from 'react';
import type { MonthlyPlanningRow } from '../model/MonthlyPlanningRow';
import type { MonthlyPlanningFilters, MonthlyPlanningUpsertItem } from '../model/types';

interface TableDataContextType {
  updateRowData: (nmId: number, updates: Partial<MonthlyPlanningRow>) => void;
  onUpsertAndRefetch?: (items: Omit<MonthlyPlanningUpsertItem, 'date'>[]) => Promise<void>;
  allProducts?: MonthlyPlanningRow[];
  setFilters?: React.Dispatch<React.SetStateAction<MonthlyPlanningFilters>>;
  filters?: MonthlyPlanningFilters;
}

const TableDataContext = createContext<TableDataContextType | null>(null);

export function TableDataProvider({
  children,
  updateRowData,
  onUpsertAndRefetch,
  allProducts,
  setFilters,
  filters,
}: {
  children: React.ReactNode;
  updateRowData: (nmId: number, updates: Partial<MonthlyPlanningRow>) => void;
  onUpsertAndRefetch?: (items: Omit<MonthlyPlanningUpsertItem, 'date'>[]) => Promise<void>;
  allProducts?: MonthlyPlanningRow[];
  setFilters?: React.Dispatch<React.SetStateAction<MonthlyPlanningFilters>>;
  filters?: MonthlyPlanningFilters;
}) {
  return (
    <TableDataContext.Provider value={{ updateRowData, onUpsertAndRefetch, allProducts, setFilters, filters }}>
      {children}
    </TableDataContext.Provider>
  );
}

export function useTableData() {
  const context = useContext(TableDataContext);
  if (!context) {
    throw new Error('useTableData must be used within TableDataProvider');
  }
  return context;
}
