import { format, parseISO } from 'date-fns';
import type { BillingCabinet } from '@/entities/cabinet';
import type { TariffKey } from '@/entities/tariff';

const DAY_MS = 24 * 60 * 60 * 1000;

export const RENEWAL_CHECKOUT_MAX_DAYS = 7;

export function fullDaysUntilExpiry(iso: string, nowMs: number = Date.now()): number {
  const end = parseISO(iso).getTime();

  return Math.ceil((end - nowMs) / DAY_MS);
}

export function formatRuDate(iso: string): string {
  return format(parseISO(iso), 'dd.MM.yyyy');
}

export function tariffTitle(tariff: TariffKey): string {
  if (tariff === 'trial') return 'Триал';

  if (tariff === 'micro') return 'Micro';

  return 'Pro';
}

export function tabStatusBadge(cabinet: BillingCabinet): string {
  const sub = cabinet.activeSubscription;

  if (!sub) return 'Нет тарифа';

  if (sub.status === 'expired') return 'Истекла';

  if (sub.status === 'cancelled') return 'Отменена';

  if (sub.tariff === 'trial') return 'Триал';

  const days = fullDaysUntilExpiry(sub.expires_at);

  if (days < 0) return 'Истекла';

  return `${days} дней`;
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
