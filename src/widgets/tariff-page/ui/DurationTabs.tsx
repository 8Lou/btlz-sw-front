'use client';

import { useEffect } from 'react';
import clsx from 'clsx';
import { ALLOWED_DURATIONS } from '@/app/api-mock/billing/_config/prices';
import {
  DURATION_LABELS,
  PURCHASE_DURATION_OPTIONS,
  usePricingConfig,
  type DurationDays,
  type TariffKey,
} from '@/entities/tariff';

interface Props {
  tariff: TariffKey;
  value: DurationDays;
  onChange: (d: DurationDays) => void;
  readOnly?: boolean;
}

export const DurationTabs = ({ tariff, value, onChange, readOnly = false }: Props) => {
  const { data: pricing } = usePricingConfig();
  const allowed = ALLOWED_DURATIONS[tariff] as readonly DurationDays[];

  useEffect(() => {
    if (readOnly) return;

    if (!allowed.includes(value)) {
      onChange(allowed[0]);
    }
  }, [allowed, value, onChange, readOnly]);

  return (
    <div
      className="flex w-full max-w-full flex-wrap rounded-xl bg-white p-1 shadow-sm"
      role="tablist"
      aria-label="Длительность подписки"
    >
      {PURCHASE_DURATION_OPTIONS.map((days) => {
        const selected = value === days;
        const enabled = allowed.includes(days);
        const discount = pricing?.durationDiscounts[days] ?? 0;
        const discountPct = Math.round(discount * 100);

        const handleClick = () => {
          if (!enabled || readOnly) return;

          onChange(days);
        };

        return (
          <button
            key={days}
            type="button"
            role="tab"
            aria-selected={selected}
            disabled={!enabled || readOnly}
            title={!enabled ? 'Доступно только на тарифе Про' : undefined}
            onClick={handleClick}
            className={clsx(
              'inline-flex h-9 items-center gap-2 rounded-lg px-4 text-sm transition-all duration-150',
              selected && enabled && 'bg-primary-500 text-white',
              !selected &&
                enabled &&
                !readOnly &&
                'cursor-pointer bg-transparent text-gray-700 hover:bg-primary-light hover:text-primary-500',
              readOnly && !selected && enabled && 'cursor-default bg-transparent text-gray-700',
              !enabled && 'cursor-not-allowed bg-transparent text-gray-400 opacity-60',
            )}
          >
            <span>{DURATION_LABELS[days]}</span>
            {discountPct > 0 && enabled ? (
              <span
                className={clsx(
                  'rounded px-1.5 py-0.5 text-xs font-semibold',
                  selected ? 'bg-white/25 text-white' : 'bg-success-light text-success',
                )}
              >
                −{discountPct}%
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
};
