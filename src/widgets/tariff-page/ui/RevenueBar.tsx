'use client';

import clsx from 'clsx';
import { usePricingConfig } from '@/entities/tariff';
import { formatMlnShort } from '@/utils/formatRevenueRub';
import { microRevenueLimit, revenueBarFillClass } from '../lib/revenueBarFill';

const PERCENT_MAX = 100;

interface Props {
  revenue90d: number;
  isMicro?: boolean;
}

export const RevenueBar = ({ revenue90d, isMicro = false }: Props) => {
  const { data: pricing } = usePricingConfig();
  const limit = microRevenueLimit(pricing?.microRevenueLimit90d);
  const limitLabel = formatMlnShort(limit);
  const ratio = revenue90d / limit;
  const over = ratio > 1;
  const fillPct = Math.min(ratio * PERCENT_MAX, PERCENT_MAX);
  const fillColorClass = revenueBarFillClass(ratio, isMicro, over);

  return (
    <div className="mb-5 rounded-lg bg-gray-100 px-4 py-3">
      <div className="mb-1.5 flex justify-between text-sm text-gray-500">
        <span>Выручка за 90 дней (лимит Микро — {limitLabel})</span>
        <span
          className={clsx('text-[13px] font-semibold', {
            'text-success': over && isMicro,
            'text-gray-900': !over || !isMicro,
          })}
        >
          {formatMlnShort(revenue90d)} / {limitLabel}
        </span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-gray-300">
        <div
          className={clsx('h-full transition-all', fillColorClass)}
          style={{ width: `${fillPct}%` }}
        />
      </div>
      {isMicro ? (
        <p className="mt-2 text-xs leading-relaxed text-gray-600">
          Выручка рассчитывается без учёта СПП и ВБ Кошелька для WB, Соинвеста для Ozon
        </p>
      ) : null}
    </div>
  );
};
