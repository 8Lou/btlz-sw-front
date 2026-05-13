'use client';

import { useCallback } from 'react';
import type { Cell } from '@tanstack/react-table';
import SharedEditableCell from '@/shared/ui/table/cells/editable/EditableCell';
import { formatFractionPercentNullable, roundTo } from '@/utils/format';
import { parsePercentInput } from '@/app/planning/month/[id]/blocks/lib/parsers';
import { useTableData } from '@/app/planning/month/[id]/context/TableDataContext';
import { useCellOptimisticStore } from '@/app/planning/month/[id]/store/cellOptimisticStore';
import type { MonthlyPlanningRow } from '@/app/planning/month/[id]/model/MonthlyPlanningRow';
import {
  getCurrentPcts,
  getWeekDays,
  pctsToSums,
  rescalePcts,
  type WeekTuple,
} from '../weekPercents';
import { buildWeekSumsPatch, readRowWeekSums } from '../weekPercentShared';
import { PLAN_MONTH_INPUT_LIMITS, withMaxValue } from '../../inputLimits';

interface Props {
  cell: Cell<MonthlyPlanningRow, number | null>;
  weekIdx: number;
  cellClassName: string;
}

export const WeekPercentCell = ({ cell, weekIdx, cellClassName }: Props) => {
  const { onUpsertAndRefetch, updateRowData, editableCellStore, filters } = useTableData();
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

  const handleSave = useCallback(
    async (parsed: number | null) => {
      if (parsed == null || !planMonth || planMonth <= 0) return;

      const currentPatch = useCellOptimisticStore.getState().patches.get(row.nmId);
      const currentPlanMonth = (currentPatch?.planMonth ?? row.planMonth) as number | null;

      if (!currentPlanMonth || currentPlanMonth <= 0) return;

      const currentSums = readRowWeekSums(currentPatch, row);
      const currentPcts = getCurrentPcts(currentPlanMonth, currentSums, daysInWeek);
      const newPcts = rescalePcts(currentPcts, weekIdx, parsed, daysInWeek);
      const newSums = pctsToSums(currentPlanMonth, newPcts);

      const newPatch = buildWeekSumsPatch(newSums);
      const rollback = buildWeekSumsPatch(currentSums as WeekTuple<number>);

      updateRowData(row.nmId, newPatch);

      try {
        await onUpsertAndRefetch?.([{ nmId: row.nmId, ...newPatch }]);
      } catch (e) {
        console.error('Не удалось сохранить % недели, откатываю значения:', e);
        updateRowData(row.nmId, rollback);
      }
    },
    [planMonth, daysInWeek, weekIdx, row, updateRowData, onUpsertAndRefetch],
  );

  if (!isEditable) {
    return (
      <div className={cellClassName}>
        {planMonth && planMonth > 0 ? formatFractionPercentNullable(cellPct, 2) : '—'}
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
      displayValueOverride={cellPct}
      editInputSelection="cursorEnd"
      activationTitle=""
      displayClassName="px-2"
      editingClassName="bg-primary-clarity-light"
    />
  );
};
