'use client';

import clsx from 'clsx';
import { MICRO_REVENUE_LIMIT_90D } from '@/app/api-mock/billing/_config/prices';
import { usePricingConfig } from '@/entities/tariff';

const REVENUE_WARN_RATIO = 0.7;
const REVENUE_CAUTION_RATIO = 0.9;
const PERCENT_MAX = 100;

interface Props {
  revenue90d: number;
  isMicro?: boolean;
}

function formatMlnShort(n: number): string {
  const mln = n / 1_000_000;

  return `${mln.toFixed(mln % 1 === 0 ? 0 : 1).replace('.', ',')} млн`;
}

export const RevenueBar = ({ revenue90d, isMicro = false }: Props) => {
  const { data: pricing } = usePricingConfig();
  const limit = pricing?.microRevenueLimit90d ?? MICRO_REVENUE_LIMIT_90D;
  const ratio = revenue90d / limit;
  const over = ratio > 1;
  const fillPct = Math.min(ratio * PERCENT_MAX, PERCENT_MAX);

  let fillColorClass = 'bg-success';

  if (over && isMicro) fillColorClass = 'bg-success';
  else if (over) fillColorClass = 'bg-warning';
  else if (ratio > REVENUE_CAUTION_RATIO) fillColorClass = 'bg-warning';
  else if (ratio > REVENUE_WARN_RATIO) fillColorClass = 'bg-yellow-300';

  return (
    <div className="mb-5 rounded-lg bg-gray-100 px-4 py-3">
      <div className="mb-1.5 flex justify-between text-sm text-gray-500">
        <span>Выручка за 90 дней (лимит Микро — 9 млн)</span>
        <span
          className={clsx(
            'text-[13px] font-semibold',
            over && isMicro ? 'text-success' : 'text-gray-900',
          )}
        >
          {formatMlnShort(revenue90d)} / 9 млн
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
