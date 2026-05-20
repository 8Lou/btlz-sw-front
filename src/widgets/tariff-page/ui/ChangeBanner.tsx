'use client';

import clsx from 'clsx';
import type { ChangeClassification } from '@/entities/tariff';
import { formatRuDate, RENEWAL_CHECKOUT_MAX_DAYS } from '../lib/cabinetSubscriptionUi';

interface Props {
  classification: ChangeClassification;
  daysRemaining: number | null;
  subscriptionEndIso: string | null;
  explicitRenewal?: boolean;
}

export const ChangeBanner = ({
  classification,
  daysRemaining,
  subscriptionEndIso,
  explicitRenewal = false,
}: Props) => {
  const { isUpgrade, isDowngrade, isSameTariff, isRenewal } = classification;
  const showRenewal = explicitRenewal || isRenewal || isSameTariff;

  if (!isUpgrade && !isDowngrade && !showRenewal) return null;

  if (isUpgrade) {
    return (
      <div
        className={clsx(
          'rounded-lg px-4 py-3 text-sm font-medium leading-snug',
          'bg-primary-light text-primary-900',
        )}
        role="status"
      >
        Апгрейд тарифа. Текущая подписка будет заменена с зачётом за неиспользованные дни.
      </div>
    );
  }

  if (isDowngrade) {
    return (
      <div
        className={clsx(
          'rounded-lg px-4 py-3 text-sm font-medium leading-snug',
          'bg-danger-light text-danger-900',
        )}
        role="status"
      >
        Даунгрейд недоступен в самообслуживании. Свяжитесь с менеджером: @X10_support_bot
      </div>
    );
  }

  if (daysRemaining === null || !subscriptionEndIso) return null;

  if (daysRemaining <= RENEWAL_CHECKOUT_MAX_DAYS) {
    return (
      <div
        className={clsx(
          'rounded-lg px-4 py-3 text-sm font-medium leading-snug',
          'bg-success-light text-gray-800',
        )}
        role="status"
      >
        Продление подписки. Новый период начнётся после {formatRuDate(subscriptionEndIso)}.
      </div>
    );
  }

  return (
    <div
      className={clsx(
        'rounded-lg px-4 py-3 text-sm font-medium leading-snug',
        'bg-warning-light text-warning-900',
      )}
      role="status"
    >
      Продление будет доступно за {RENEWAL_CHECKOUT_MAX_DAYS} дней до окончания (
      {formatRuDate(subscriptionEndIso)})
    </div>
  );
};
