'use client';

import type { DurationDays } from '@/entities/tariff';
import { usePricingConfig } from '@/entities/tariff';

interface Props {
  durationDays: DurationDays;
}

export const DurationDiscountBadge = ({ durationDays }: Props) => {
  const { data: pricing } = usePricingConfig();
  const rate = pricing?.durationDiscounts[durationDays] ?? 0;

  if (rate <= 0) return null;

  const pct = Math.round(rate * 100);

  return (
    <span
      className="ml-1.5 rounded border border-current/40 bg-current/12 px-1.5 py-0.5 text-[0.65rem] font-semibold leading-none tabular-nums"
      aria-hidden
    >
      −{pct}%
    </span>
  );
};
