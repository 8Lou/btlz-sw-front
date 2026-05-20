'use client';

import type { InlineDokupkaCalc } from '@/entities/tariff';
import { formatCurrencyRub } from '@/utils/format';
import { tariffTitle } from '../lib/cabinetSubscriptionUi';
import { SummaryLineItem } from './SummaryLineItem';

const MODULE_LABEL = { gem: 'Gem', fin: 'Fin' } as const;

interface Props {
  inline: InlineDokupkaCalc;
}

export const SummaryDokupkaLines = ({ inline }: Props) => (
  <div className="space-y-3">
    {inline.modules.map(({ key, days, total }) => (
      <SummaryLineItem
        key={key}
        label={`${MODULE_LABEL[key]} (${days} дн.)`}
        amount={formatCurrencyRub(total)}
      />
    ))}
    {inline.skuPacks.map(({ size, qty, total }) => (
      <SummaryLineItem
        key={size}
        label={`+${size} SKU × ${qty}`}
        amount={formatCurrencyRub(total)}
      />
    ))}
    {inline.extraUsersDelta > 0 ? (
      <SummaryLineItem
        label={`Доп. доступы +${inline.extraUsersDelta}`}
        amount={formatCurrencyRub(inline.extraUsersTotal)}
      />
    ) : null}
    {inline.needsBundledRenewal ? (
      <SummaryLineItem
        label={`Автопродление тарифа ${tariffTitle(inline.tariff)} на 1 мес.`}
        amount={formatCurrencyRub(inline.bundledTariffPrice)}
      />
    ) : null}
  </div>
);
