'use client';

import { useEffect, useState } from 'react';
import clsx from 'clsx';
import { CheckCircle2, Sparkles } from 'lucide-react';
import { usePricingConfig } from '@/entities/tariff';
import type { BillingCabinet } from '@/entities/cabinet';
import type { ModuleKey } from '@/entities/tariff';
import { CancelButton } from '@/features/subscription-cancel';
import {
  fullDaysUntilExpiry,
  formatRuDate,
  tariffTitle,
} from '@/widgets/tariff-page/lib/cabinetSubscriptionUi';
import {
  dayWord,
  hourWord,
  subscriptionProgressPercent,
  trialHoursUntilExpiry,
} from '@/widgets/tariff-page/lib/subscriptionProgress';

const MODULE_LABEL: Record<ModuleKey, string> = {
  gem: 'Gem',
  fin: 'Fin',
};

const SKU_PACK_SIZES = [10, 50, 100, 500] as const;

const TRIAL_TICK_MS = 60_000;

interface Props {
  cabinet: BillingCabinet;
}

export const ActiveSubscriptionOverview = ({ cabinet }: Props) => {
  const sub = cabinet.activeSubscription;
  const { data: pricing } = usePricingConfig();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (sub?.tariff !== 'trial') return;

    const id = setInterval(() => setNow(Date.now()), TRIAL_TICK_MS);

    return () => clearInterval(id);
  }, [sub?.tariff]);

  if (!sub || sub.status !== 'active') return null;

  const isTrial = sub.tariff === 'trial';
  const isCancelled = sub.cancelled_at !== null;
  const remaining = fullDaysUntilExpiry(sub.expires_at, now);
  const expiringSoon = remaining <= 7;
  const trialHoursLeft = isTrial ? trialHoursUntilExpiry(sub.expires_at, now) : 0;
  const progressPct = subscriptionProgressPercent(
    sub.durationDays,
    remaining,
    isTrial,
    trialHoursLeft,
  );

  const baseSku = pricing?.baseSku[sub.tariff] ?? 0;
  const baseUsers = pricing?.baseUsers[sub.tariff] ?? 0;
  const packSku = SKU_PACK_SIZES.reduce((s, size) => s + size * (sub.sku_packs[size] ?? 0), 0);
  const totalSku = baseSku + packSku;
  const totalUsers = baseUsers + sub.extra_users;

  const borderClass = clsx('mb-6 rounded-2xl border-2 p-5 shadow-sm', {
    'border-primary-200 bg-primary-light': isTrial,
    'border-gray-300 bg-gray-50': !isTrial && isCancelled,
    'border-success/40 bg-success-light/40': !isTrial && !isCancelled,
  });

  const progressBarClass = clsx('h-full transition-all', {
    'bg-primary-500': isTrial,
    'bg-danger': !isTrial && expiringSoon,
    'bg-success': !isTrial && !expiringSoon,
  });

  const moduleRows = (['gem', 'fin'] as ModuleKey[]).filter((k) => sub.modules[k]);

  return (
    <div className={borderClass}>
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          {isTrial ? (
            <Sparkles size={18} className="text-primary-500" strokeWidth={2.5} />
          ) : (
            <CheckCircle2
              size={18}
              className={clsx({ 'text-gray-500': isCancelled, 'text-success': !isCancelled })}
              strokeWidth={2.5}
            />
          )}
          <h3 className="text-base font-semibold text-gray-900">
            {isTrial
              ? `Пробный тариф активен — осталось ${trialHoursLeft} ${hourWord(trialHoursLeft)}`
              : `Подписка ${tariffTitle(sub.tariff)} активна — до ${formatRuDate(sub.expires_at)}`}
          </h3>
        </div>
        <CancelButton cabinet={cabinet} variant="link" />
      </div>

      <div className="mb-3">
        {!isTrial ? (
          <div className="mb-1.5 flex justify-between text-[13px] text-gray-600">
            <span>
              Осталось{' '}
              <b className="text-gray-900">
                {remaining} {dayWord(remaining)}
              </b>
              {isCancelled ? (
                <span className="ml-2 text-gray-500">· автопродление отключено</span>
              ) : null}
            </span>
            <span className="text-gray-500">Срок подписки — {sub.durationDays} дней</span>
          </div>
        ) : null}
        <div className="h-1.5 overflow-hidden rounded-full bg-gray-200">
          <div className={progressBarClass} style={{ width: `${progressPct}%` }} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-x-8 gap-y-1 text-[13px] text-gray-700 sm:grid-cols-2">
        <div className="space-y-1">
          {moduleRows.map((key) => (
            <div key={key}>
              <span className="text-gray-500">Модуль:</span>{' '}
              <b className="text-gray-900">{MODULE_LABEL[key]}</b>{' '}
              <span className="text-gray-500">— до {formatRuDate(sub.expires_at)}</span>
            </div>
          ))}
        </div>
        <div className="space-y-1">
          <div>
            <span className="text-gray-500">Активных SKU:</span>{' '}
            <b className="text-gray-900">до {totalSku}</b>
          </div>
          <div>
            <span className="text-gray-500">Пользовательских доступов:</span>{' '}
            <b className="text-gray-900">{totalUsers}</b>
          </div>
        </div>
      </div>
    </div>
  );
};
