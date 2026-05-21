import { parseISO } from 'date-fns';

import type { BillingCabinet as CabinetEntity } from '@/entities/cabinet';
import type {
  BillingCabinet as PricingCabinet,
  Subscription as PricingSubscription,
} from '@/entities/tariff/model/types';
import { MS_PER_DAY } from '@/shared/consts/timeConstants';

function toPricingSubscription(sub: NonNullable<CabinetEntity['activeSubscription']>): PricingSubscription {
  const end = parseISO(sub.expires_at).getTime();
  const daysRemaining = Math.ceil((end - Date.now()) / MS_PER_DAY);

  return {
    tariff: sub.tariff,
    durationDays: sub.durationDays,
    daysRemaining,
    modules: { ...sub.modules },
    skuPacks: { ...sub.sku_packs },
    extraUsers: sub.extra_users,
  };
}

export function mapCabinetsForPricing(cabinets: CabinetEntity[]): PricingCabinet[] {
  return cabinets.map((c) => ({
    sid: c.sid,
    revenue90d: c.revenue90d,
    activeSubscription: c.activeSubscription ? toPricingSubscription(c.activeSubscription) : null,
  }));
}
