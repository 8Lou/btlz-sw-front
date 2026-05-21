'use client';

import type { BillingCabinet } from '@/entities/cabinet';
import { ActiveSubscriptionOverview } from '@/features/subscription-overview';
import { CancelButton } from '@/features/subscription-cancel';
import { fullDaysUntilExpiry, formatRuDate, tariffTitle } from '../lib/cabinetSubscriptionUi';

interface Props {
  cabinet: BillingCabinet;
  mode?: 'view' | 'edit';
}

export const CabinetCard = ({ cabinet, mode = 'view' }: Props) => {
  if (mode === 'edit') {
    return null;
  }

  const sub = cabinet.activeSubscription;
  const hasActiveSub = sub !== null && sub.status === 'active';

  if (hasActiveSub) {
    return (
      <article>
        <ActiveSubscriptionOverview
          cabinet={cabinet}
          cancelAction={<CancelButton cabinet={cabinet} variant="link" />}
        />
      </article>
    );
  }

  const tariffBadge = sub
    ? `${tariffTitle(sub.tariff)} · ${sub.status === 'expired' ? 'Истекла' : 'Отменена'}`
    : 'Нет тарифа';

  let daysLine: string;

  if (!sub) {
    daysLine = '—';
  } else if (sub.status === 'expired') {
    daysLine = `Истекла ${formatRuDate(sub.expires_at)}`;
  } else {
    const d = fullDaysUntilExpiry(sub.expires_at);

    daysLine = d >= 0 ? `Осталось дней: ${d}` : `Истекла ${formatRuDate(sub.expires_at)}`;
  }

  return (
    <article className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      <header className="border-b border-gray-100 px-5 py-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">{cabinet.name}</h2>
            <p className="mt-0.5 text-2xs text-gray-500">SID: {cabinet.sid}</p>
          </div>
          <span className="rounded-full bg-primary-clarity-light px-3 py-1 text-xs font-medium text-primary-800">
            {tariffBadge}
          </span>
        </div>
      </header>

      <div className="px-5 py-4 text-sm text-gray-800">
        <p className="font-medium">{daysLine}</p>
      </div>
    </article>
  );
};
