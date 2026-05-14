'use client';

import { AlertTriangle, Info, XCircle } from 'lucide-react';
import type { BillingCabinet } from '@/entities/cabinet';
import {
  formatRuDate,
  fullDaysUntilExpiry,
  subscriptionBannerKind,
} from '../lib/cabinetSubscriptionUi';

interface Props {
  cabinet: BillingCabinet;
}

export const SubscriptionWarningBanner = ({ cabinet }: Props) => {
  const kind = subscriptionBannerKind(cabinet);

  if (kind === 'none') return null;

  const sub = cabinet.activeSubscription;

  const wrapClass =
    kind === 'soon'
      ? 'bg-warning-light text-warning-900'
      : kind === 'expired'
        ? 'bg-danger-light text-danger-900'
        : 'bg-primary-light text-primary-900';

  const Icon = kind === 'soon' ? AlertTriangle : kind === 'expired' ? XCircle : Info;

  let message: string;

  if (kind === 'no_sub') {
    message = 'Активируйте тариф, чтобы начать работу';
  } else if (kind === 'expired' && sub) {
    message = `Подписка истекла ${formatRuDate(sub.expires_at)}`;
  } else if (kind === 'soon' && sub) {
    const days = fullDaysUntilExpiry(sub.expires_at);

    message = `Подписка истекает через ${days} дней`;
  } else {
    message = 'Подписка истекла';
  }

  return (
    <div className={`mb-6 flex items-start gap-3 rounded-lg px-4 py-3 ${wrapClass}`} role="status">
      <Icon className="mt-0.5 size-5 shrink-0" strokeWidth={2} aria-hidden />
      <p className="text-sm font-medium leading-snug">{message}</p>
    </div>
  );
};
