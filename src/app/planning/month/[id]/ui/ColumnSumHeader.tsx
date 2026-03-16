'use client';

import {
  formatCurrencyRub,
  formatFractionPercent,
  formatNumber,
  formatSignedFractionPercentDelta,
  formatSignedPercentDelta,
} from '@/utils/format';
import { useTableData } from '@/app/planning/month/[id]/context/TableDataContext';
import type { MonthlyPlanningRow } from '@/app/planning/month/[id]/model/MonthlyPlanningRow';

function sumColumnValues(rows: MonthlyPlanningRow[], accessor: keyof MonthlyPlanningRow): number {
  return rows.reduce((sum, row) => {
    const value = row[accessor];
    const n = typeof value === 'number' && Number.isFinite(value) ? value : 0;
    return sum + n;
  }, 0);
}

function averageColumnValues(
  rows: MonthlyPlanningRow[],
  accessor: keyof MonthlyPlanningRow,
): number {
  let total = 0;
  let count = 0;
  for (const row of rows) {
    const value = row[accessor];
    if (typeof value === 'number' && Number.isFinite(value)) {
      total += value;
      count += 1;
    }
  }
  return count > 0 ? total / count : 0;
}

interface ColumnSumHeaderProps {
  accessor: keyof MonthlyPlanningRow;
  format:
    | 'currency'
    | 'number'
    | 'fractionPercent'
    | 'signedPercentDelta'
    | 'signedFractionPercentDelta';
  fractionDigits?: number;
  className?: string;
}

const PERCENT_FORMATS: readonly ColumnSumHeaderProps['format'][] = [
  'fractionPercent',
  'signedPercentDelta',
  'signedFractionPercentDelta',
];

const FORMAT_FNS: Record<
  ColumnSumHeaderProps['format'],
  (sum: number, fractionDigits?: number) => string
> = {
  currency: (sum) => formatCurrencyRub(sum),
  number: (sum, fd) => formatNumber(sum, fd ?? 0),
  fractionPercent: (sum, fd) => formatFractionPercent(sum, fd ?? 2),
  signedPercentDelta: (sum, fd) => formatSignedPercentDelta(sum, fd ?? 2),
  signedFractionPercentDelta: (sum, fd) => formatSignedFractionPercentDelta(sum, fd ?? 1),
};

export const ColumnSumHeader = ({
  accessor,
  format,
  fractionDigits,
  className,
}: ColumnSumHeaderProps) => {
  const { allProducts = [] } = useTableData();
  const isPercentFormat = PERCENT_FORMATS.includes(format);
  const value = isPercentFormat
    ? averageColumnValues(allProducts, accessor)
    : sumColumnValues(allProducts, accessor);
  const formatFn = FORMAT_FNS[format];

  return <div className={className}>{formatFn(value, fractionDigits)}</div>;
};
