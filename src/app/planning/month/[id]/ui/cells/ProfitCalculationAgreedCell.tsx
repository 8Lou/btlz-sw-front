'use client';

import React from 'react';
import type { Row } from '@tanstack/react-table';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import Checkbox from '@/shared/ui/checkbox/Checkbox';
import { useTableData } from '../../context/TableDataContext';

export default function ProfitCalculationAgreedCell({ row }: { row: Row<MonthlyPlanningRow> }) {
  const { updateRowData, onUpsertAndRefetch } = useTableData();

  const handleChange = async (newChecked: boolean) => {
    updateRowData(row.original.nmId, { isAgreed: newChecked });
    await onUpsertAndRefetch?.([{ nmId: row.original.nmId, isAgreed: newChecked }]);
  };

  return (
    <div className="flex items-center justify-center w-full h-full min-h-[36px]">
      <Checkbox
        size="md"
        checked={row.original.isAgreed}
        onChange={handleChange}
        className="border !border-[var(--color-primary-500)]"
      />
    </div>
  );
}
