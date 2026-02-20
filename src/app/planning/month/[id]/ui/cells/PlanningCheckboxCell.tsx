'use client';

import React from 'react';
import { Row } from '@tanstack/react-table';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { ToastType } from '@/contexts/ToastContext/types';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import type { MonthlyPlanningUpsertItem } from '../../model/types';
import Checkbox from '@/shared/ui/checkbox/Checkbox';
import { useTableData } from '../../context/TableDataContext';

type CheckboxField = 'from_season_plan' | 'is_plan_completed';
type ApiField = keyof Pick<MonthlyPlanningUpsertItem, 'fromSeasonPlan' | 'isPlanCompleted'>;

const FIELD_TO_API: Record<CheckboxField, ApiField> = {
  from_season_plan: 'fromSeasonPlan',
  is_plan_completed: 'isPlanCompleted',
};

interface PlanningCheckboxCellProps {
  row: Row<MonthlyPlanningRow>;
  field: CheckboxField;
}

export default function PlanningCheckboxCell({ row, field }: PlanningCheckboxCellProps) {
  const checked = row.original[field];
  const { updateRowData, onUpsertAndRefetch } = useTableData();
  const { showToast } = useToast();
  const apiField = FIELD_TO_API[field];

  const handleChange = async (newChecked: boolean) => {
    const rowUpdate = { [field]: newChecked } as Partial<MonthlyPlanningRow>;
    const upsertPayload = { nmId: row.original.nm_id, [apiField]: newChecked };

    updateRowData(row.original.nm_id, rowUpdate);

    if (!onUpsertAndRefetch) return;

    try {
      await onUpsertAndRefetch([upsertPayload]);
    } catch {
      updateRowData(row.original.nm_id, { [field]: checked } as Partial<MonthlyPlanningRow>);
      showToast('Не удалось сохранить изменения', ToastType.Error);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center gap-2.5 py-1.5 px-2">
      <Checkbox
        size="md"
        checked={checked}
        onChange={handleChange}
        className="shrink-0 border !border-[var(--color-primary-500)]"
      />
    </div>
  );
}
