'use client';

import { useTableData } from '@/app/planning/month/[id]/context/TableDataContext';
import type { MonthlyPlanningRow } from '@/app/planning/month/[id]/model/MonthlyPlanningRow';
import {
  ColumnAggregateHeader,
  type AggregateHeaderFormat,
} from '@/shared/ui/table/plugins/ColumnAggregateHeader';

interface ColumnSumHeaderProps {
  accessor: keyof MonthlyPlanningRow;
  format: AggregateHeaderFormat;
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

  return (
    <ColumnAggregateHeader
      rows={allProducts}
      accessor={accessor}
      format={format}
      fractionDigits={fractionDigits}
      className={className}
    />
  );
};
