import type { CellContext } from '@tanstack/react-table';
import { getDivergingColor } from '@/shared/lib/color-scale';
import type { MonthlyPlanningRow } from '@/app/planning/month/[id]/model';
import { MARGIN_PLAN_DIVERGING_HEX } from '@/shared/ui/table/cells/colorScale';

const MARGIN_MIN_POINT = 0;

export function getMarginBackgroundColor(
  value: number | null | undefined,
  max: number,
): string | null {
  if (value == null || !Number.isFinite(value)) return null;

  if (value <= MARGIN_MIN_POINT) return MARGIN_PLAN_DIVERGING_HEX.low;

  if (!Number.isFinite(max) || max <= MARGIN_MIN_POINT) return MARGIN_PLAN_DIVERGING_HEX.low;

  return getDivergingColor(value, MARGIN_MIN_POINT, max, {
    midColor: MARGIN_PLAN_DIVERGING_HEX.mid,
    lowColor: MARGIN_PLAN_DIVERGING_HEX.low,
    highColor: MARGIN_PLAN_DIVERGING_HEX.high,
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
