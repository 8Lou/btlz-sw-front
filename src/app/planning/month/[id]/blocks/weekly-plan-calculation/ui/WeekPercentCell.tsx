'use client';

import { useCallback, useState } from 'react';
import type { Cell } from '@tanstack/react-table';
import SharedEditableCell from '@/shared/ui/table/cells/editable/EditableCell';
import { formatFractionPercentNullable, roundTo } from '@/utils/format';
import { parsePercentInput } from '@/app/planning/month/[id]/blocks/lib/parsers';
import { useTableData } from '@/app/planning/month/[id]/context/TableDataContext';
import { useCellOptimisticStore } from '@/app/planning/month/[id]/store/cellOptimisticStore';
import type { MonthlyPlanningRow } from '@/app/planning/month/[id]/model/MonthlyPlanningRow';
import { getCurrentPcts, getWeekDays, weekIdxToNumber } from '../weekPercents';
import { readRowWeekSums } from '../weekPercentShared';
import { PLAN_MONTH_INPUT_LIMITS, withMaxValue } from '../../inputLimits';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { ToastType } from '@/contexts/ToastContext/types';

interface Props {
  cell: Cell<MonthlyPlanningRow, number | null>;
  weekIdx: number;
  cellClassName: string;
}

export const WeekPercentCell = ({ cell, weekIdx, cellClassName }: Props) => {
  const { onUpsertAndRefetch, editableCellStore, filters } = useTableData();
  const { showToast } = useToast();
  const row = cell.row.original;
  const month = filters?.month ?? new Date().getMonth() + 1;
  const year = filters?.year ?? new Date().getFullYear();
  const daysInWeek = getWeekDays(year, month);

  const patch = useCellOptimisticStore((s) => s.patches.get(row.nmId));
  const planMonth = (patch?.planMonth ?? row.planMonth) as number | null;
  const weekSums = readRowWeekSums(patch, row);
  const pcts = getCurrentPcts(planMonth, weekSums, daysInWeek);
  const cellPct = pcts[weekIdx];
  const isEditable = !!planMonth && planMonth > 0 && row.isDetailedByWeeks;
  const [pendingPct, setPendingPct] = useState<number | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const displayPct = pendingPct ?? cellPct;

  const handleSave = useCallback(
    async (parsed: number | null) => {
      if (parsed == null || !planMonth || planMonth <= 0) return;

      const week = weekIdxToNumber(weekIdx);

      if (!week) return;

      setPendingPct(parsed);
      setIsSaving(true);

      try {
        await onUpsertAndRefetch?.([
          {
            nmId: row.nmId,
            weekPercentPatch: { week, percent: parsed },
          },
        ]);
        setPendingPct(null);
      } catch (e) {
        console.error('Не удалось сохранить % недели:', e);
        setPendingPct(null);
        showToast('Не удалось сохранить % недели', ToastType.Error);
      } finally {
        setIsSaving(false);
      }
    },
    [planMonth, weekIdx, row.nmId, onUpsertAndRefetch, showToast],
  );

  if (!isEditable) {
    return (
      <div className={cellClassName}>
        {planMonth && planMonth > 0 ? formatFractionPercentNullable(displayPct, 2) : '—'}
      </div>
    );
  }

  return (
    <SharedEditableCell
      cell={cell}
      editableCellStore={editableCellStore}
      onSave={handleSave}
      formatValue={(v: number | null) => formatFractionPercentNullable(v, 2)}
      parseValue={withMaxValue(parsePercentInput, PLAN_MONTH_INPUT_LIMITS.percent)}
      toEditStr={(v: number | null) => (v == null ? '' : String(roundTo(v * 100, 2)))}
      displayValueOverride={displayPct}
      editInputSelection="cursorEnd"
      activationTitle=""
      displayClassName={isSaving ? 'px-2 opacity-50' : 'px-2'}
      editingClassName="bg-primary-clarity-light"
    />
  );
};
