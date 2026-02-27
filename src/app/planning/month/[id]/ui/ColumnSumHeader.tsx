'use client';

import { formatCurrencyRub, formatNumber, formatPercent } from '@/utils/format';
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

export function ColumnSumHeader({
  accessor,
  format,
  fractionDigits,
  className,
}: ColumnSumHeaderProps) {
  const { allProducts = [] } = useTableData();
  const sum = sumColumnValues(allProducts, accessor);

  let text: string;
  if (format === 'currency') {
    text = formatCurrencyRub(sum);
  } else if (format === 'percent') {
    text = formatPercent(sum, fractionDigits ?? 2);
  } else {
    text = formatNumber(sum, fractionDigits ?? 0);
  }

  return <div className={className}>{text}</div>;
}
