'use client';

import type { BillingCabinet } from '@/entities/cabinet';
import { getCabinetTotalSku, usePricingConfig } from '@/entities/tariff';
import { ActiveSubscriptionOverview } from '@/features/subscription-overview';
import { CancelButton } from '@/features/subscription-cancel';
import { fullDaysUntilExpiry, formatRuDate, tariffTitle } from '../lib/cabinetSubscriptionUi';
import { RevenueBar } from './RevenueBar';

interface Props {
  cabinet: BillingCabinet;
  mode?: 'view' | 'edit';
}

export const CabinetCard = ({ cabinet, mode = 'view' }: Props) => {
  const { data: pricing } = usePricingConfig();

  if (mode === 'edit') {
    return null;
  }

  const sub = cabinet.activeSubscription;
  const hasActiveSub = sub !== null && sub.status === 'active';
  const totalSku = pricing ? getCabinetTotalSku(cabinet, pricing) : 0;
  const hideRevenue = sub?.tariff === 'pro';

  if (hasActiveSub) {
    return (
      <article className="rounded-2xl bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="text-xl font-semibold leading-tight text-gray-900">{cabinet.name}</div>
          <div className="text-sm text-gray-500">
            Всего SKU в кабинете: <b className="font-medium text-gray-700">{totalSku}</b>
          </div>
        </div>
        {!hideRevenue ? (
          <RevenueBar revenue90d={cabinet.revenue90d} isMicro={sub.tariff === 'micro'} />
        ) : null}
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
    <article className="overflow-hidden rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <header className="mb-4 border-b border-gray-100 pb-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">{cabinet.name}</h2>
            <p className="mt-0.5 text-sm text-gray-500">
              Всего SKU в кабинете: <b className="font-medium text-gray-700">{totalSku}</b>
            </p>
          </div>
          <span className="rounded-full bg-primary-clarity-light px-3 py-1 text-xs font-medium text-primary-800">
            {tariffBadge}
          </span>
        </div>
      </header>

      <RevenueBar revenue90d={cabinet.revenue90d} />

      <div className="text-sm text-gray-800">
        <p className="font-medium">{daysLine}</p>
      </div>
    </article>
  );
};
