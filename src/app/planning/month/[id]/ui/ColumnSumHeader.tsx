'use client';

import { formatCurrencyRub, formatNumber, formatPercent } from '@/utils/format';
import { useTableData } from '@/app/planning/month/[id]/context/TableDataContext';
import type { MonthlyPlanningRow } from '@/app/planning/month/[id]/model/MonthlyPlanningRow';

function sumColumnValues(rows: MonthlyPlanningRow[], accessor: keyof MonthlyPlanningRow): number {
  return rows.reduce((sum, row) => {
    const v = row[accessor];
    const n = typeof v === 'number' && Number.isFinite(v) ? v : 0;
    return sum + n;
  }, 0);
}

function averageColumnValue(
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
  format: 'currency' | 'number' | 'percent';
  fractionDigits?: number;
  className?: string;
}

export const ColumnSumHeader = ({
  accessor,
  format,
  fractionDigits,
  className,
}: ColumnSumHeaderProps) => {
  const { allProducts = [] } = useTableData();
  const sum = sumColumnValues(allProducts, accessor);

  if (format === 'currency') {
    return <div className={className}>{formatCurrencyRub(sum)}</div>;
  }

  if (format === 'percent') {
    const average = averageColumnValue(allProducts, accessor);

    return <div className={className}>{formatPercent(average, fractionDigits ?? 2)}</div>;
  }

  return <div className={className}>{formatNumber(sum, fractionDigits ?? 0)}</div>;
};
