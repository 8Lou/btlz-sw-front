'use client';

import React from 'react';
import type { Row } from '@tanstack/react-table';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import Checkbox from '@/shared/ui/checkbox/Checkbox';
import { useTableData } from '../../context/TableDataContext';

const AGREED_FIELD = 'profit_calculation_agreed' as const;

export default function ProfitCalculationAgreedCell({ row }: { row: Row<MonthlyPlanningRow> }) {
  const raw = (row.original as unknown as Record<string, boolean | undefined>)[AGREED_FIELD];
  const checked = raw === true;
  const { updateRowData, onUpsertAndRefetch } = useTableData();

  const handleChange = async (newChecked: boolean) => {
    updateRowData(row.original.nm_id, { [AGREED_FIELD]: newChecked } as Partial<MonthlyPlanningRow>);
    // @ts-expect-error: need to fix AGREED_FIELD typescript error
    await onUpsertAndRefetch?.([{ nmId: row.original.nm_id, [AGREED_FIELD]: newChecked }]);
  };

  return (
    <div className="flex items-center justify-center w-full h-full min-h-[36px]">
      <Checkbox
        size="md"
        checked={checked}
        onChange={handleChange}
        className="border !border-[var(--color-primary-500)]"
      />
    </div>
  );
}
