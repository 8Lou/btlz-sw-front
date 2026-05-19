'use client';

import clsx from 'clsx';
import type { BillingCabinet } from '@/entities/cabinet';
import type { SkuPackSize } from '@/entities/tariff';
import { CancelButton } from '@/features/subscription-cancel';
import { fullDaysUntilExpiry, formatRuDate, tariffTitle } from '../lib/cabinetSubscriptionUi';

const SKU_ORDER: SkuPackSize[] = [10, 50, 100, 500];

const sectionTitleClass = 'text-xs font-semibold uppercase tracking-wide text-gray-500';

interface Props {
  cabinet: BillingCabinet;
  mode?: 'view' | 'edit';
}

export const CabinetCard = ({ cabinet, mode = 'view' }: Props) => {
  if (mode === 'edit') {
    return null;
  }

  const sub = cabinet.activeSubscription;

  const tariffBadge = sub
    ? `${tariffTitle(sub.tariff)} · ${sub.status === 'active' ? 'Активна' : sub.status === 'expired' ? 'Истекла' : 'Отменена'}`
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

  const moduleRows = [
    { label: 'GEM', on: sub?.modules.gem ?? false },
    { label: 'Финансы', on: sub?.modules.fin ?? false },
  ];

  return (
    <article className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      <header className="border-b border-gray-100 px-5 py-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">{cabinet.name}</h2>
            <p className="mt-0.5 text-2xs text-gray-500">SID: {cabinet.sid}</p>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2">
            {sub?.cancelled_at && sub.status !== 'expired' && (
              <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-800">
                Отменена, действует до {formatRuDate(sub.expires_at)}
              </span>
            )}
            <span className="rounded-full bg-primary-clarity-light px-3 py-1 text-xs font-medium text-primary-800">
              {tariffBadge}
            </span>
          </div>
        </div>
      </header>

      <div className="space-y-5 px-5 py-4 text-sm text-gray-800">
        <section>
          <h3 className={sectionTitleClass}>Подписка</h3>
          <p className="mt-1 font-medium">{daysLine}</p>
        </section>

        <section>
          <h3 className={sectionTitleClass}>Модули</h3>
          <ul className="mt-2 space-y-1.5">
            {moduleRows.map(({ label, on }) => (
              <li key={label} className="flex items-center gap-2">
                <span className={clsx(on ? 'text-success' : 'text-gray-400')} aria-hidden>
                  {on ? '✓' : '○'}
                </span>
                <span>{label}</span>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h3 className={sectionTitleClass}>SKU-пакеты</h3>
          <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 sm:grid-cols-4">
            {SKU_ORDER.map((size) => (
              <li key={size} className="flex justify-between gap-2 text-gray-700">
                <span>+{size}</span>
                <span className="font-medium tabular-nums">{sub?.sku_packs[size] ?? 0}</span>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h3 className={sectionTitleClass}>Доп. доступы</h3>
          <p className="mt-1 tabular-nums">{sub?.extra_users ?? 0}</p>
        </section>
      </div>

      <footer className="border-t border-gray-100 px-5 py-4">
        <div data-slot="card-actions" className="flex flex-wrap gap-2">
          <CancelButton cabinet={cabinet} />
        </div>
      </footer>
    </article>
  );
};
