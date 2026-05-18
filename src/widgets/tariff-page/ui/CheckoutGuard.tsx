'use client';

import { useMemo } from 'react';
import type { BillingCabinet } from '@/entities/cabinet';
import { classifyChange, type CabinetConfig } from '@/entities/tariff';
import { fullDaysUntilExpiry, RENEWAL_CHECKOUT_MAX_DAYS } from '../lib/cabinetSubscriptionUi';

export type CheckoutBlockReason = 'downgrade-blocked' | 'early-renewal-blocked' | null;

export const CHECKOUT_BLOCKED_TOOLTIP: Record<
  Exclude<CheckoutBlockReason, null>,
  string
> = {
  'downgrade-blocked': 'Даунгрейд недоступен в самообслуживании.',
  'early-renewal-blocked': `Продление откроется за ${RENEWAL_CHECKOUT_MAX_DAYS} дней до окончания подписки.`,
};

export interface CheckoutEligibility {
  eligible: boolean;
  reason: CheckoutBlockReason;
}

export function useCheckoutEligibility(
  draft: CabinetConfig,
  cabinet: BillingCabinet,
): CheckoutEligibility {
  return useMemo(() => {
    const sub = cabinet.activeSubscription;

    if (!sub || sub.status !== 'active') {
      return { eligible: true, reason: null };
    }

    const classification = classifyChange(
      { tariff: sub.tariff, durationDays: sub.durationDays },
      { tariff: draft.tariff, durationDays: draft.durationDays },
    );

    const daysRemaining = fullDaysUntilExpiry(sub.expires_at);

    if (classification.isDowngrade) {
      return { eligible: false, reason: 'downgrade-blocked' };
    }

    if (classification.isSameTariff && daysRemaining > RENEWAL_CHECKOUT_MAX_DAYS) {
      return { eligible: false, reason: 'early-renewal-blocked' };
    }

    return { eligible: true, reason: null };
  }, [
    cabinet.activeSubscription?.id,
    cabinet.activeSubscription?.durationDays,
    cabinet.activeSubscription?.expires_at,
    cabinet.activeSubscription?.status,
    cabinet.activeSubscription?.tariff,
    draft.durationDays,
    draft.tariff,
  ]);
}
