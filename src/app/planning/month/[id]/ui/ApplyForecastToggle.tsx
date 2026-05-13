'use client';

import { useCallback, useState } from 'react';
import type { Table } from '@tanstack/react-table';
import Checkbox from '@/shared/ui/checkbox/Checkbox';
import { useTableData } from '../context/TableDataContext';
import { useCellOptimisticStore } from '../store/cellOptimisticStore';
import { getEffectiveForecastValue } from '../lib/forecast-effective-value';
import type { MonthlyPlanningRow } from '../model/MonthlyPlanningRow';

interface Props {
  table: Table<MonthlyPlanningRow>;
}

/**
 * One-shot чекбокс «Взять план из прогноза»: при включении массово копирует
 * вычисленный прогноз (`forecastPlanMonthSum` с учётом локальных правок дней/тренда/внешки)
 * в `planMonth` всех видимых строк через один upsert. Снятие галочки ничего не откатывает.
 */
export default function ApplyForecastToggle({ table }: Props) {
  const { onUpsertAndRefetch, updateRowData, filters } = useTableData();
  const [checked, setChecked] = useState(false);
  const [isApplying, setIsApplying] = useState(false);

  const apply = useCallback(async () => {
    const visibleRows = table.getRowModel().rows;
    const store = useCellOptimisticStore.getState();
    const upsertItems: Array<{ nmId: number; planMonth: number }> = [];

    for (const r of visibleRows) {
      const orig = r.original;
      const patch = store.patches.get(orig.nmId);
      const forecast = getEffectiveForecastValue(orig, patch, filters?.planType);

      if (forecast == null) continue;

      const planMonth = Math.round(forecast);

      updateRowData(orig.nmId, { planMonth });
      upsertItems.push({ nmId: orig.nmId, planMonth });
    }

    if (upsertItems.length === 0) return;

    setIsApplying(true);

    try {
      await onUpsertAndRefetch?.(upsertItems);
    } catch (e) {
      console.error('Не удалось применить прогноз к планам:', e);
    } finally {
      setIsApplying(false);
    }
  }, [table, filters?.planType, onUpsertAndRefetch, updateRowData]);

  const handleToggle = useCallback(
    (next: boolean) => {
      if (isApplying) return;

      setChecked(next);

      if (next) void apply();
    },
    [apply, isApplying],
  );

  return (
    <div className="flex cursor-pointer items-center gap-2 select-none">
      <Checkbox
        className="border-primary-500"
        size="md"
        checked={checked}
        onChange={handleToggle}
      />
      <span className="text-sm text-gray-800" onClick={() => handleToggle(!checked)}>
        Взять план из прогноза
      </span>
    </div>
  );
}
