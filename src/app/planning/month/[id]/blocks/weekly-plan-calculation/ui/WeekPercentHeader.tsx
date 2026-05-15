'use client';

import { useCallback, useState, type KeyboardEvent, type MouseEvent } from 'react';
import type { Table } from '@tanstack/react-table';
import clsx from 'clsx';
import InfoTooltip from '@/shared/ui/tooltip/InfoTooltip';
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
import {
  buildWeekSumsPatch,
  readRowWeekSums,
  WEEK_PERCENT_FIELDS,
  WEEK_PERCENT_TOOLTIP,
} from '../weekPercentShared';

interface Props {
  weekIdx: number;
  table: Table<MonthlyPlanningRow>;
  headerClassName: string;
  subClassName: string;
  subReadonlyClassName: string;
  subRowOnly?: boolean;
}

export const WeekPercentHeader = ({
  weekIdx,
  table,
  headerClassName,
  subClassName,
  subReadonlyClassName,
  subRowOnly = false,
}: Props) => {
  const { onUpsertAndRefetch, updateRowData, filters } = useTableData();
  const month = filters?.month ?? new Date().getMonth() + 1;
  const year = filters?.year ?? new Date().getFullYear();
  const daysInWeek = getWeekDays(year, month);

  const totals = table.options.meta?.totals;
  const totalPlanMonth = totals?.planMonth ?? 0;
  const totalForWeek = (totals?.[WEEK_PERCENT_FIELDS[weekIdx]] as number | undefined) ?? 0;
  const totalDays = daysInWeek.reduce((s, d) => s + d, 0);
  const defaultPct =
    totalPlanMonth > 0
      ? totalForWeek / totalPlanMonth
      : totalDays > 0
        ? daysInWeek[weekIdx] / totalDays
        : 0;

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');

  const startEdit = useCallback(() => {
    setDraft(String(roundTo(defaultPct * 100, 2)));
    setEditing(true);
  }, [defaultPct]);

  const handlePercentDisplayClick = useCallback((e: MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    startEdit();
  }, [startEdit]);

  const commit = useCallback(async () => {
    setEditing(false);
    const parsed = parsePercentInput(draft);

    if (parsed == null) return;

    const visibleRows = table.getRowModel().rows;
    const upsertItems: Array<Partial<MonthlyPlanningRow> & { nmId: number }> = [];
    const rollbackByNmId = new Map<number, Partial<MonthlyPlanningRow>>();
    const store = useCellOptimisticStore.getState();

    for (const r of visibleRows) {
      const orig = r.original;
      const rowPatch = store.patches.get(orig.nmId);
      const rowPlanMonth = (rowPatch?.planMonth ?? orig.planMonth) as number | null;

      if (!rowPlanMonth || rowPlanMonth <= 0) continue;

      const rowSums = readRowWeekSums(rowPatch, orig);
      const currentPcts = getCurrentPcts(rowPlanMonth, rowSums, daysInWeek);
      const newPcts = rescalePcts(currentPcts, weekIdx, parsed, daysInWeek);
      const newSums = pctsToSums(rowPlanMonth, newPcts);

      const newPatch = buildWeekSumsPatch(newSums);
      const rollback = buildWeekSumsPatch(rowSums as WeekTuple<number>);

      rollbackByNmId.set(orig.nmId, rollback);
      updateRowData(orig.nmId, newPatch);
      upsertItems.push({ nmId: orig.nmId, ...newPatch });
    }

    if (upsertItems.length === 0) return;

    try {
      await onUpsertAndRefetch?.(upsertItems);
    } catch (e) {
      console.error('Не удалось применить % к видимым строкам:', e);

      for (const [nmId, rollback] of rollbackByNmId.entries()) {
        updateRowData(nmId, rollback);
      }
    }
  }, [draft, daysInWeek, weekIdx, table, updateRowData, onUpsertAndRefetch]);

  const handlePercentDraftKeyDown = useCallback(
    (e: KeyboardEvent<HTMLInputElement>) => {
      e.stopPropagation();

      if (e.key === 'Enter') {
        e.preventDefault();
        void commit();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        setEditing(false);
      }
    },
    [commit],
  );

  const isWeeklyEditEnabled = !!filters?.isWeeklyCalculation;
  const subClass = clsx(subClassName, isWeeklyEditEnabled ? '!bg-white' : subReadonlyClassName);

  const percentBody =
    editing && isWeeklyEditEnabled ? (
      <input
        autoFocus
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => void commit()}
        onKeyDown={handlePercentDraftKeyDown}
        onClick={(e) => e.stopPropagation()}
        className="h-full w-full bg-transparent px-1 text-center text-sm outline-none"
      />
    ) : (
      <div
        onClick={isWeeklyEditEnabled ? handlePercentDisplayClick : undefined}
        className={clsx(
          'flex h-full w-full items-center justify-center px-1',
          isWeeklyEditEnabled && 'hover:bg-primary-clarity-light cursor-pointer',
        )}
      >
        {formatFractionPercentNullable(defaultPct, 2)}
      </div>
    );

  if (subRowOnly) {
    return (
      <div className="flex h-full min-h-0 w-full min-w-0 flex-col">
        <InfoTooltip
          text={WEEK_PERCENT_TOOLTIP}
          position="bottom"
          delay={300}
          textWrap
          indicator
          parentClassName={clsx('flex h-full min-h-0 w-full flex-1 flex-col', headerClassName)}
          contentClassName="max-w-xs text-left"
        >
          <div className={subClass}>{percentBody}</div>
        </InfoTooltip>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 w-full min-w-0 flex-col">
      <InfoTooltip
        text={WEEK_PERCENT_TOOLTIP}
        position="bottom"
        delay={300}
        textWrap
        indicator
        parentClassName={headerClassName}
        contentClassName="max-w-xs text-left"
      >
        <span aria-hidden>&nbsp;</span>
      </InfoTooltip>
      <div className={subClass}>{percentBody}</div>
    </div>
  );
};
