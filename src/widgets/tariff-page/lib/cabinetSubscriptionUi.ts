import { format, parseISO } from 'date-fns';
import type { BillingCabinet } from '@/entities/cabinet';
import type { TariffKey } from '@/entities/tariff';
import { TARIFF_NAMES } from '@/entities/tariff';
import { RENEWAL_CHECKOUT_MAX_DAYS } from '@/shared/config/billing';
import { MS_PER_DAY } from '@/shared/consts/timeConstants';

export { RENEWAL_CHECKOUT_MAX_DAYS };

export function fullDaysUntilExpiry(iso: string, nowMs: number = Date.now()): number {
  const end = parseISO(iso).getTime();

  return Math.ceil((end - nowMs) / MS_PER_DAY);
}

export function formatRuDate(iso: string): string {
  return format(parseISO(iso), 'dd.MM.yyyy');
}

export function tariffTitle(tariff: TariffKey): string {
  return TARIFF_NAMES[tariff];
}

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
    label: `${TARIFF_NAMES[sub.tariff]} · ${Math.max(0, days)}д`,
    badgeClass: isActive ? 'bg-white/25 text-white' : inactiveClass,
  };
}

export type SubscriptionBannerKind = 'none' | 'no_sub' | 'expired' | 'soon';

export function subscriptionBannerKind(cabinet: BillingCabinet): SubscriptionBannerKind {
  const sub = cabinet.activeSubscription;

  if (!sub) return 'no_sub';

  if (sub.status === 'expired') return 'expired';

  if (sub.status === 'cancelled') return 'none';

  const days = fullDaysUntilExpiry(sub.expires_at);

  if (days < 0) return 'expired';

  if (sub.status === 'active' && days <= RENEWAL_CHECKOUT_MAX_DAYS) return 'soon';

  return 'none';
}

export function pickDefaultCabinetSid(cabinets: BillingCabinet[]): string | undefined {
  if (!cabinets.length) return undefined;

  const withActive = cabinets.find(
    (c) =>
      c.activeSubscription?.status === 'active' || c.activeSubscription?.status === 'cancelled',
  );

  if (withActive) return withActive.sid;

  return cabinets[0]?.sid;
}
