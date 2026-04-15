import { createColumnHelper, type Column } from '@tanstack/react-table';
import { MonthlyPlanningRow } from '../model/MonthlyPlanningRow';

export type PlanningColumnSortIconState = 'none' | 'asc' | 'desc';

export function getColumnSortIconState<TData, TValue>(
  column: Column<TData, TValue>,
): PlanningColumnSortIconState {
  const raw = column.getIsSorted();
  return raw === 'asc' || raw === 'desc' ? raw : 'none';
}

export const columnHelper = createColumnHelper<MonthlyPlanningRow>();

export const WIDTHS = {
  XXSM: 60,
  XSM: 80,
  SM: 100,
  MD: 120,
  LG: 136,
  XL: 150,
  XL2: 166,
  XL3: 180,
  XL4: 200,
  XL5: 250,
};

export const SORT_ICON_COLUMN_WIDTH = 20;
