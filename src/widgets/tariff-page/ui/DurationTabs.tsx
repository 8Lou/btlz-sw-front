'use client';

import clsx from 'clsx';
import { ALLOWED_DURATIONS } from '@/app/api-mock/billing/_config/prices';
import type { DurationDays, TariffKey } from '@/entities/tariff';
import { DurationDiscountBadge } from './DurationDiscountBadge';

interface Props {
  tariff: TariffKey;
  value: DurationDays;
  onChange: (d: DurationDays) => void;
}

const DURATION_LABELS: Record<DurationDays, string> = {
  3: '3 дня',
  30: '1 мес',
  60: '2 мес',
  90: '3 мес',
  180: '6 мес',
  360: '12 мес',
};

function labelFor(d: DurationDays): string {
  return DURATION_LABELS[d];
}

export const DurationTabs = ({ tariff, value, onChange }: Props) => {
  const durations = ALLOWED_DURATIONS[tariff] as readonly DurationDays[];

  return (
    <div className="flex flex-wrap gap-2" role="tablist">
      {durations.map((d) => {
        const selected = value === d;
        const handleClick = () => {
          onChange(d);
        };

        return (
          <button
            key={d}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={handleClick}
            className={clsx(
              'inline-flex items-center rounded-lg px-4 py-2 text-sm font-medium transition-colors',
              {
                'bg-primary-500 text-white': selected,
                'border border-gray-200 bg-white text-gray-800 hover:border-gray-300': !selected,
              },
            )}
          >
            <span className="flex items-center">
              {labelFor(d)}
              <DurationDiscountBadge durationDays={d} />
            </span>
          </button>
        );
      })}
    </div>
  );
};
