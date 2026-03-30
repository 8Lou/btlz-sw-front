'use client';

import React, { useState } from 'react';
import { Row } from '@tanstack/react-table';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { ToastType } from '@/contexts/ToastContext/types';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import type { MonthlyPlanningUpsertItem } from '../../model/types';
import Checkbox from '@/shared/ui/checkbox/Checkbox';
import { useTableData } from '../../context/TableDataContext';

type CheckboxField = 'fromSeasonPlan' | 'isPlanCompleted' | 'isAgreed';

interface PlanningCheckboxCellProps {
  row: Row<MonthlyPlanningRow>;
  field: CheckboxField;
}

export default function PlanningCheckboxCell({ row, field }: PlanningCheckboxCellProps) {
  const checked = row.original[field];
  const { updateRowData, onUpsertAndRefetch } = useTableData();
  const { showToast } = useToast();
  const [isSaving, setIsSaving] = useState(false);

  const handleChange = async (newChecked: boolean) => {
    const rowUpdate: Partial<Pick<MonthlyPlanningRow, CheckboxField>> = { [field]: newChecked };
    const upsertPayload: Omit<MonthlyPlanningUpsertItem, 'date'> = {
      nmId: row.original.nmId,
      [field]: newChecked,
    };

    updateRowData(row.original.nmId, rowUpdate);

    if (!onUpsertAndRefetch) return;

    setIsSaving(true);
    try {
      await onUpsertAndRefetch([upsertPayload]);
    } catch {
      const rollbackUpdate: Partial<Pick<MonthlyPlanningRow, CheckboxField>> = { [field]: checked };
      updateRowData(row.original.nmId, rollbackUpdate);
      showToast('Не удалось сохранить изменения', ToastType.Error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center gap-2.5 py-1.5 px-2">
      <Checkbox
        size="md"
        checked={checked}
        disabled={isSaving}
        onChange={handleChange}
        className="shrink-0 border !border-[var(--color-primary-500)]"
      />
    </div>
  );
}
