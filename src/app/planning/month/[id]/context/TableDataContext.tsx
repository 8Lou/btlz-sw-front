'use client';

import React, { createContext, useContext } from 'react';
import type { MonthlyPlanningRow } from '../model/MonthlyPlanningRow';

interface TableDataContextType {
  updateRowData: (nmId: number, updates: Partial<MonthlyPlanningRow>) => void;
}

const TableDataContext = createContext<TableDataContextType | null>(null);

export function TableDataProvider({
  children,
  updateRowData,
}: {
  children: React.ReactNode;
  updateRowData: (nmId: number, updates: Partial<MonthlyPlanningRow>) => void;
}) {
  return (
    <TableDataContext.Provider value={{ updateRowData }}>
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
