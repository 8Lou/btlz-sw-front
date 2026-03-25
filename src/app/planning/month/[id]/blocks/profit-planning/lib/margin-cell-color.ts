import type { CellContext } from '@tanstack/react-table';
import { getDivergingColor } from '@/shared/lib/color-scale';
import type { MonthlyPlanningRow } from '@/app/planning/month/[id]/model';

const MARGIN_COLOR_YELLOW = '#F9D878';
const MARGIN_COLOR_GREEN = '#71B98D';
const MARGIN_COLOR_RED = '#E37E73';

export function getMarginBackgroundColor(
  value: number | null | undefined,
  min: number,
  max: number,
): string | null {
  if (value == null || !Number.isFinite(value)) return null;
  if (value < 0) return MARGIN_COLOR_RED;
  return getDivergingColor(value, min, max, {
    midColor: MARGIN_COLOR_YELLOW,
    lowColor: MARGIN_COLOR_RED,
    highColor: MARGIN_COLOR_GREEN,
  });
}

export interface ColumnRange {
  min: number;
  max: number;
}

export function getColumnMinMax(
  ctx: CellContext<MonthlyPlanningRow, number | null | undefined>,
): ColumnRange | null {
  const rows = ctx.table.getRowModel().rows;
  const column = ctx.column;
  const accessorFn = (column.columnDef as { accessorFn?: (row: MonthlyPlanningRow) => unknown })
    .accessorFn;
  if (!rows?.length || !accessorFn) return null;

  let min = Number.POSITIVE_INFINITY;
  let max = Number.NEGATIVE_INFINITY;

  for (const row of rows) {
    const raw = accessorFn(row.original) as number | null | undefined;
    if (raw == null || !Number.isFinite(raw)) continue;
    if (raw < min) min = raw;
    if (raw > max) max = raw;
  }

  if (!Number.isFinite(min) || !Number.isFinite(max)) return null;
  return { min, max };
}
