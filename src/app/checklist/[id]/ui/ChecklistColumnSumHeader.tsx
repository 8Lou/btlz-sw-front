'use client';

import type { ChecklistDay } from '@/app/checklist/[id]/model/checklist.types';
import { useChecklistStore } from '@/app/checklist/[id]/model/checklistStore';
import {
  ColumnAggregateHeader,
  type AggregateHeaderFormat,
} from '@/shared/ui/table/plugins/ColumnAggregateHeader';

interface Props {
  accessor: keyof ChecklistDay;
  format: AggregateHeaderFormat;
  fractionDigits?: number;
  className?: string;
}

export const ChecklistColumnSumHeader = ({ accessor, format, fractionDigits, className }: Props) => {
  const allRows = useChecklistStore((s) => s.allRows);

  return (
    <ColumnAggregateHeader
      rows={allRows}
      accessor={accessor}
      format={format}
      fractionDigits={fractionDigits}
      className={className}
    />
  );
}
