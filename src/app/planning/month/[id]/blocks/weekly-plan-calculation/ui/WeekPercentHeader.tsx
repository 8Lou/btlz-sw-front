'use client';

import { useCallback, useState } from 'react';
import type { Table } from '@tanstack/react-table';
import clsx from 'clsx';
import InfoTooltip from '@/shared/ui/tooltip/InfoTooltip';
import { formatFractionPercentNullable, roundTo } from '@/utils/format';
import { parsePercentInput } from '@/app/planning/month/[id]/blocks/lib/parsers';
import { useTableData } from '@/app/planning/month/[id]/context/TableDataContext';
import type { MonthlyPlanningRow } from '@/app/planning/month/[id]/model/MonthlyPlanningRow';
import type { MonthlyPlanningUpsertItem } from '@/api';
import { getWeekDays, weekIdxToNumber } from '../weekPercents';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { ToastType } from '@/contexts/ToastContext/types';
import { WEEK_PERCENT_FIELDS, WEEK_PERCENT_TOOLTIP } from '../weekPercentShared';

interface Props {
  weekIdx: number;
  table: Table<MonthlyPlanningRow>;
  headerClassName: string;
  subClassName: string;
  subReadonlyClassName: string;
}

export const WeekPercentHeader = ({
  weekIdx,
  table,
  headerClassName,
  subClassName,
  subReadonlyClassName,
}: Props) => {
  const { onUpsertAndRefetch, filters } = useTableData();
  const { showToast } = useToast();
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

  const commit = useCallback(async () => {
    setEditing(false);
    const parsed = parsePercentInput(draft);

    if (parsed == null) return;

    const week = weekIdxToNumber(weekIdx);

    if (!week) return;

    const visibleRows = table.getRowModel().rows;
    const upsertItems: Array<Omit<MonthlyPlanningUpsertItem, 'date'>> = [];

    for (const r of visibleRows) {
      const orig = r.original;

      if (!orig.planMonth || orig.planMonth <= 0) continue;

      upsertItems.push({
        nmId: orig.nmId,
        weekPercentPatch: { week, percent: parsed },
      });
    }

    if (upsertItems.length === 0) return;

    try {
      await onUpsertAndRefetch?.(upsertItems);
    } catch (e) {
      console.error('Не удалось применить % к видимым строкам:', e);
      showToast('Не удалось применить % к видимым строкам', ToastType.Error);
    }
  }, [draft, weekIdx, table, onUpsertAndRefetch, showToast]);

  const isWeeklyEditEnabled = !!filters?.isWeeklyCalculation;
  const subClass = clsx(subClassName, isWeeklyEditEnabled ? '!bg-white' : subReadonlyClassName);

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
      <div className={subClass}>
        {editing && isWeeklyEditEnabled ? (
          <input
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={() => void commit()}
            onKeyDown={(e) => {
              e.stopPropagation();

              if (e.key === 'Enter') {
                e.preventDefault();
                void commit();
              } else if (e.key === 'Escape') {
                e.preventDefault();
                setEditing(false);
              }
            }}
            onClick={(e) => e.stopPropagation()}
            className="h-full w-full bg-transparent px-1 text-center text-sm outline-none"
          />
        ) : (
          <div
            onClick={
              isWeeklyEditEnabled
                ? (e) => {
                    e.stopPropagation();
                    startEdit();
                  }
                : undefined
            }
            className={clsx(
              'flex h-full w-full items-center justify-center px-1',
              isWeeklyEditEnabled && 'hover:bg-primary-clarity-light cursor-pointer',
            )}
          >
            {formatFractionPercentNullable(defaultPct, 2)}
          </div>
        )}
      </div>
    </div>
  );
};
