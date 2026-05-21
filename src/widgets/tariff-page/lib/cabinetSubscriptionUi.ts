import { format, parseISO } from 'date-fns';
import type { BillingCabinet } from '@/entities/cabinet';
import type { TariffKey } from '@/entities/tariff';
import { TARIFF_NAMES } from '@/entities/tariff';
import { MS_PER_DAY } from '@/shared/consts/timeConstants';

export {
  formatRuDate,
  fullDaysUntilExpiry,
  pickDefaultCabinetSid,
  RENEWAL_CHECKOUT_MAX_DAYS,
  subscriptionBannerKind,
  tariffTitle,
} from '@/entities/cabinet/lib/cabinetSubscriptionUi';

export type { SubscriptionBannerKind } from '@/entities/cabinet/lib/cabinetSubscriptionUi';

export interface TabStatusMeta {
  label: string;
  badgeClass: string;
}

function inactiveSubBadgeClass(daysRemaining: number): string {
  if (daysRemaining <= 0) return 'bg-danger-light text-danger';

  if (daysRemaining <= 5) return 'bg-warning-light text-gray-900';

  return 'bg-success-light text-success';
}

export function tabStatusMeta(cabinet: BillingCabinet, isActive: boolean): TabStatusMeta {
  const sub = cabinet.activeSubscription;

  if (!sub || sub.status === 'expired' || sub.status === 'cancelled') {
    return {
      label: 'Не оплачен',
      badgeClass: isActive ? 'bg-white/25 text-white' : 'bg-danger-light text-danger',
    };
  }

  if (sub.tariff === 'trial') {
    const days = Math.max(0, fullDaysUntilExpiry(sub.expires_at));

    return {
      label: `Пробный · ${days}д`,
      badgeClass: isActive ? 'bg-white/25 text-white' : 'bg-warning-light text-gray-900',
    };
  }

  const days = fullDaysUntilExpiry(sub.expires_at);
  const inactiveClass = inactiveSubBadgeClass(days);

  return {
    label: `${TARIFF_NAMES[sub.tariff as TariffKey]} · ${Math.max(0, days)}д`,
    badgeClass: isActive ? 'bg-white/25 text-white' : inactiveClass,
  };
}
