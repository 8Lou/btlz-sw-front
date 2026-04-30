'use client';

import { useTableData } from '@/app/planning/month/[id]/context/TableDataContext';
import type { MonthlyPlanningRow } from '@/app/planning/month/[id]/model/MonthlyPlanningRow';
import type { MonthlyPlanningTotals } from '@/app/planning/month/[id]/model/MonthlyPlanningTotals';
import {
  ColumnAggregateHeader,
  type AggregateHeaderFormat,
} from '@/shared/ui/table/plugins/ColumnAggregateHeader';

export type ColumnSumAccessor = Extract<keyof MonthlyPlanningRow, keyof MonthlyPlanningTotals>;

interface ColumnSumHeaderProps {
  accessor: ColumnSumAccessor;
  format: AggregateHeaderFormat;
  totals?: MonthlyPlanningTotals;
  fractionDigits?: number;
  className?: string;
}

export const ColumnSumHeader = ({
  accessor,
  format,
  totals,
  fractionDigits,
  className,
}: ColumnSumHeaderProps) => {
  const { allProducts = [] } = useTableData();
  const hasBackendTotals = totals != null;
  const backendValue = totals?.[accessor] ?? null;

  return (
    <ColumnAggregateHeader
      rows={allProducts}
      accessor={accessor}
      format={format}
      value={backendValue}
      hasProvidedValue={hasBackendTotals}
      fractionDigits={fractionDigits}
      className={className}
    />
  );
};
