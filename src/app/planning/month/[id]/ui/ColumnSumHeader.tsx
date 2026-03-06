'use client';

import { formatCurrencyRub, formatNumber, formatPercentDynamic } from '@/utils/format';
import { useTableData } from '../context/TableDataContext';
import type { MonthlyPlanningRow } from '../model/MonthlyPlanningRow';

function sumColumnValues(rows: MonthlyPlanningRow[], accessor: keyof MonthlyPlanningRow): number {
  return rows.reduce((sum, row) => {
    const v = row[accessor];
    const n = typeof v === 'number' && Number.isFinite(v) ? v : 0;
    return sum + n;
  }, 0);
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
    return <div className={className}>{formatPercentDynamic(sum, fractionDigits ?? 2)}</div>;
  }

  return <div className={className}>{formatNumber(sum, fractionDigits ?? 0)}</div>;
};
