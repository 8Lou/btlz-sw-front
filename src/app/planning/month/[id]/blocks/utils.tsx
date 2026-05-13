import { createColumnHelper, type Column } from '@tanstack/react-table';
import type { MonthlyPlanningRow } from '../model/MonthlyPlanningRow';
import type { MonthlyPlanningTotals } from '../model/MonthlyPlanningTotals';

/** Кастомный header колонок плана, где `table.options.meta.totals` — строка итогов. */
export interface PlanningTotalsHeaderContext {
  column: Column<MonthlyPlanningRow, unknown>;
  table: { options: { meta?: { totals?: MonthlyPlanningTotals } } };
}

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
