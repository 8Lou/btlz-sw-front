'use client';

import React, { useState } from 'react';
import { Row } from '@tanstack/react-table';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { ToastType } from '@/contexts/ToastContext/types';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import Checkbox from '@/shared/ui/checkbox/Checkbox';
import { useTableData } from '../../context/TableDataContext';
import {
  runPlanningCheckboxMutation,
  type PlanningCheckboxField,
} from './runPlanningCheckboxMutation';
import { useCellOptimisticStore } from '../../store/cellOptimisticStore';

interface PlanningCheckboxCellProps {
  row: Row<MonthlyPlanningRow>;
  field: PlanningCheckboxField;
}

export default function PlanningCheckboxCell({ row, field }: PlanningCheckboxCellProps) {
  const optimisticChecked = useCellOptimisticStore(
    (store) => store.patches.get(row.original.nmId)?.[field],
  );
  const checked = optimisticChecked ?? row.original[field];
  const { updateRowData, onUpsertAndRefetch, enqueuePlanningMutation } = useTableData();
  const { showToast } = useToast();
  const [isSaving, setIsSaving] = useState(false);

  const handleChange = async (newChecked: boolean) => {
    if (!onUpsertAndRefetch) return;

    setIsSaving(true);

    try {
      await runPlanningCheckboxMutation({
        enqueuePlanningMutation,
        updateRowData,
        onUpsertAndRefetch,
        onSaveError: () => showToast('Не удалось сохранить изменения', ToastType.Error),
        nmId: row.original.nmId,
        field,
        newChecked,
        previousChecked: row.original[field],
      });
    } catch (err) {
      console.error(err);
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
        preserveCheckedStyleWhenDisabled
        onChange={handleChange}
        className="shrink-0 border !border-primary-500"
      />
    </div>
  );
}
