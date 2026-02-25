'use client';

import React, { createContext, useContext, useState } from 'react';
import type { MonthlyPlanningRow } from '../model/MonthlyPlanningRow';
import type { MonthlyPlanningFilters, MonthlyPlanningUpsertItem } from '../model/types';

interface EditingCell {
  cellId: string;
  nmId: number;
  fieldName: keyof MonthlyPlanningRow;
}

interface TableDataContextType {
  updateRowData: (nmId: number, updates: Partial<MonthlyPlanningRow>) => void;
  onUpsertAndRefetch?: (items: Omit<MonthlyPlanningUpsertItem, 'date'>[]) => Promise<void>;
  allProducts?: MonthlyPlanningRow[];
  setFilters?: React.Dispatch<React.SetStateAction<MonthlyPlanningFilters>>;
  filters?: MonthlyPlanningFilters;
  editingCell: EditingCell | null;
  startEditing: (nmId: number, fieldName: keyof MonthlyPlanningRow, cellId: string) => void;
  stopEditing: () => void;
}

const TableDataContext = createContext<TableDataContextType | null>(null);

interface TableDataProps {
  children: React.ReactNode;
  updateRowData: (nmId: number, updates: Partial<MonthlyPlanningRow>) => void;
  onUpsertAndRefetch?: (items: Omit<MonthlyPlanningUpsertItem, 'date'>[]) => Promise<void>;
  allProducts?: MonthlyPlanningRow[];
  setFilters?: React.Dispatch<React.SetStateAction<MonthlyPlanningFilters>>;
  filters?: MonthlyPlanningFilters;
}

export function TableDataProvider({
  children,
  updateRowData,
  onUpsertAndRefetch,
  allProducts,
  setFilters,
  filters,
}: TableDataProps) {
  const [editingCell, setEditingCell] = useState<EditingCell | null>(null);

  const startEditing = (nmId: number, fieldName: keyof MonthlyPlanningRow, cellId: string) => {
    setEditingCell({ cellId, nmId, fieldName });
  };

  const stopEditing = () => {
    setEditingCell(null);
  };

  return (
    <TableDataContext.Provider
      value={{
        updateRowData,
        onUpsertAndRefetch,
        allProducts,
        setFilters,
        filters,
        editingCell,
        startEditing,
        stopEditing,
      }}
    >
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
