'use client';

import React from 'react';
import { Row } from '@tanstack/react-table';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import Checkbox from '@/shared/ui/checkbox/Checkbox';
import { useTableData } from '../../context/TableDataContext';

export default function SeasonPlanCheckboxCell({ row }: { row: Row<MonthlyPlanningRow> }) {
  const checked = row.original.from_season_plan;
  const { updateRowData, onUpsertAndRefetch } = useTableData();

  const handleChange = async (newChecked: boolean) => {
    updateRowData(row.original.nm_id, { from_season_plan: newChecked });
    await onUpsertAndRefetch?.([{ nmId: row.original.nm_id, fromSeasonPlan: newChecked }]);
  };

  return (
    <div className="flex items-center justify-center gap-[10px] pt-[6px] pr-[7px] pb-[6px] pl-[7px]">
      <Checkbox
        size="md"
        checked={checked}
        onChange={handleChange}
        className='border !border-[var(--color-primary-500)]'
      />
    </div>
  );
}
