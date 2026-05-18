'use client';

import clsx from 'clsx';
import { InfoTooltip } from '@/shared/ui/tooltip';
import {
  isSignificantSku,
  type ActionPlanRow,
  type FocusCategory,
} from '../model/action-plan.types';

const CRITICAL_TOOLTIP =
  'Значимые SKU: доля выкупов ≥5% от общего оборота ИЛИ доля вложенного капитала (по себестоимости) ≥5%.';

export type FocusTab = 'all' | 'traffic' | 'conversions' | 'stocks' | 'profit';

const TABS: Array<{ value: FocusTab; label: string }> = [
  { value: 'all', label: 'Все' },
  { value: 'traffic', label: 'Трафик' },
  { value: 'conversions', label: 'Конверсии' },
  { value: 'stocks', label: 'Остатки' },
  { value: 'profit', label: 'Прибыль' },
];

// После выравнивания категорий по справочнику Опасности 2.0 (лист «Действия»)
// FocusCategory совпадает с FocusTab 1:1 для значимых значений.
export function categoryToTab(c: FocusCategory): FocusTab {
  return c;
}

interface Props {
  rows: ActionPlanRow[];
  value: FocusTab;
  onChange: (next: FocusTab) => void;
  criticalOnly: boolean;
  onCriticalToggle: (next: boolean) => void;
}

export const FocusGroupTabs = ({
  rows,
  value,
  onChange,
  criticalOnly,
  onCriticalToggle,
}: Props) => {
  // Категорийный счёт зависит от того, включен ли модификатор «Критичные» —
  // тогда показываем количество критичных задач внутри каждой категории.
  const counts = new Map<FocusTab, number>();
  let criticalCount = 0;

  for (const r of rows) {
    const significant = isSignificantSku(r);

    if (significant) criticalCount++;

    if (criticalOnly && !significant) continue;

    const k = categoryToTab(r.category);

    counts.set(k, (counts.get(k) ?? 0) + 1);
    counts.set('all', (counts.get('all') ?? 0) + 1);
  }

  return (
    <div className="flex flex-wrap items-center gap-1">
      {TABS.map((tab) => {
        const count = counts.get(tab.value) ?? 0;
        const active = tab.value === value;

        return (
          <button
            key={tab.value}
            type="button"
            onClick={() => onChange(tab.value)}
            className={clsx(
              'rounded-full px-3 py-1 text-[12px] font-medium border transition-colors',
              active
                ? 'bg-primary-600 border-primary-600 text-white'
                : 'bg-white border-gray-300 text-gray-800 hover:bg-gray-50',
            )}
          >
            {tab.label}
            {count > 0 && (
              <span className={clsx('ml-1', active ? 'text-white/80' : 'text-gray-500')}>
                {count}
              </span>
            )}
          </button>
        );
      })}
      {/* Модификатор «Критичные» — независимый toggle, комбинируется с любым табом. */}
      <InfoTooltip text={CRITICAL_TOOLTIP} position="bottom" textWrap>
        <button
          type="button"
          onClick={() => onCriticalToggle(!criticalOnly)}
          className={clsx(
            'ml-2 rounded-full px-3 py-1 text-[12px] font-medium border transition-colors',
            criticalOnly
              ? 'bg-rose-600 border-rose-600 text-white'
              : 'bg-white border-gray-300 text-gray-800 hover:bg-gray-50',
          )}
        >
          🔥 Критичные
          {criticalCount > 0 && (
            <span className={clsx('ml-1', criticalOnly ? 'text-white/80' : 'text-gray-500')}>
              {criticalCount}
            </span>
          )}
        </button>
      </InfoTooltip>
    </div>
  );
};
