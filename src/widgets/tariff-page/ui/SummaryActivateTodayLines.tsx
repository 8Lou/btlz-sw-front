'use client';

import type { CabinetCalc } from '@/entities/tariff';
import { formatCurrencyRub } from '@/utils/format';
import { SummaryLineItem } from './SummaryLineItem';

const MODULE_LABEL = { gem: 'Gem', fin: 'Fin' } as const;

interface Props {
  breakdown: CabinetCalc;
}

export const SummaryActivateTodayLines = ({ breakdown }: Props) => {
  if (breakdown.activateTodayTotal <= 0) return null;

  return (
    <section className="space-y-2">
      {breakdown.activateTodayModules.map(({ key, days, total }) => (
        <SummaryLineItem
          key={key}
          label={`${MODULE_LABEL[key]} с сегодня (${days} дн.)`}
          amount={formatCurrencyRub(total)}
        />
      ))}
      {breakdown.activateTodaySkuPacks.map(({ size, qty, days, total }) => (
        <SummaryLineItem
          key={size}
          label={`+${size} SKU × ${qty} с сегодня (${days} дн.)`}
          amount={formatCurrencyRub(total)}
        />
      ))}
      {breakdown.activateTodayExtraUsersTotal > 0 ? (
        <SummaryLineItem
          label={`Доп. доступы +${breakdown.activateTodayExtraUsersDelta} с сегодня`}
          amount={formatCurrencyRub(breakdown.activateTodayExtraUsersTotal)}
        />
      ) : null}
    </section>
  );
};
