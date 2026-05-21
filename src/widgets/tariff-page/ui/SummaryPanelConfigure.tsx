'use client';

import type { BillingCabinet } from '@/entities/cabinet';
import type { PromoCode } from '@/entities/billing-promo';
import { classifyChange, type CabinetCalc, type CabinetConfig } from '@/entities/tariff';
import { PromoCodeInput } from '@/features/checkout-card/ui/PromoCodeInput';
import { formatCurrencyRub } from '@/utils/format';
import { fullDaysUntilExpiry, tariffTitle } from '../lib/cabinetSubscriptionUi';
import { MODULE_LABEL } from '../lib/labels';
import { ChangeBanner } from './ChangeBanner';
import { SummaryActivateTodayLines } from './SummaryActivateTodayLines';
import { SummaryLineItem } from './SummaryLineItem';

const SECTION_HEADING_CLASS = 'text-xs font-semibold uppercase tracking-wide text-gray-500';

interface ChangeBannerProps {
  classification: ReturnType<typeof classifyChange>;
  daysRemaining: number | null;
  subscriptionEndIso: string | null;
}

interface Props {
  draft: CabinetConfig;
  cabinet: BillingCabinet;
  breakdown: CabinetCalc;
  changeBannerProps: ChangeBannerProps;
  appliedPromo: PromoCode | null;
  promoInput: string;
  onPromoInputChange: (value: string) => void;
  onPromoApply: (promo: PromoCode) => void;
  onPromoClear: () => void;
}

export const SummaryPanelConfigure = ({
  draft,
  cabinet,
  breakdown,
  changeBannerProps,
  appliedPromo,
  promoInput,
  onPromoInputChange,
  onPromoApply,
  onPromoClear,
}: Props) => {
  const durationPct =
    draft.tariff === 'pro' && breakdown.durationDiscount > 0
      ? Math.round(breakdown.durationDiscount * 100)
      : null;

  const cabinetPct =
    draft.tariff === 'pro' && breakdown.cabinetDiscount > 0
      ? Math.round(breakdown.cabinetDiscount * 100)
      : null;

  const modulesSection =
    breakdown.modules.length === 0 ? (
      <p className="text-sm text-gray-500">Нет включённых</p>
    ) : (
      <div className="space-y-2">
        {breakdown.modules.map(({ key, gross, discounted }) => (
          <SummaryLineItem
            key={key}
            label={MODULE_LABEL[key]}
            amount={formatCurrencyRub(discounted)}
            struckAmount={gross !== discounted ? formatCurrencyRub(gross) : undefined}
          />
        ))}
      </div>
    );

  return (
    <>
      <ChangeBanner
        classification={changeBannerProps.classification}
        daysRemaining={changeBannerProps.daysRemaining}
        subscriptionEndIso={changeBannerProps.subscriptionEndIso}
        explicitRenewal={draft.explicitRenewal}
      />

      <PromoCodeInput
        value={promoInput}
        onChange={onPromoInputChange}
        onApply={onPromoApply}
        onClear={onPromoClear}
        cabinetId={cabinet.id}
      />

      <SummaryLineItem
        label={`Базовый тариф ${tariffTitle(draft.tariff)}`}
        amount={formatCurrencyRub(breakdown.baseDisc)}
        struckAmount={
          breakdown.baseRaw !== breakdown.baseDisc
            ? formatCurrencyRub(breakdown.baseRaw)
            : undefined
        }
      />

      <section className="space-y-2">
        <h3 className={SECTION_HEADING_CLASS}>Модули</h3>
        {modulesSection}
      </section>

      <section className="space-y-2">
        <h3 className={SECTION_HEADING_CLASS}>SKU-пакеты</h3>
        {breakdown.skuPacks.length === 0 ? (
          <p className="text-sm text-gray-500">Нет выбранных</p>
        ) : (
          <div className="space-y-2">
            {breakdown.skuPacks.map(({ size, qty, total }) => (
              <SummaryLineItem
                key={size}
                label={`+${size} × ${qty}`}
                amount={formatCurrencyRub(total)}
              />
            ))}
          </div>
        )}
      </section>

      <SummaryLineItem
        label={
          <span className="block">
            Доп. пользователи
            <span className="mt-0.5 block text-xs font-normal text-gray-500">
              {draft.extraUsers} × {formatCurrencyRub(breakdown.extraUserUnitRub)}
            </span>
          </span>
        }
        amount={formatCurrencyRub(breakdown.extraUsersTotal)}
      />

      <SummaryActivateTodayLines breakdown={breakdown} />

      <section className="space-y-2">
        <h3 className={SECTION_HEADING_CLASS}>Скидки</h3>
        {durationPct === null && cabinetPct === null ? (
          <p className="text-sm text-gray-500">Нет</p>
        ) : (
          <div className="space-y-1.5 text-sm text-gray-800">
            {durationPct !== null ? (
              <p className="tabular-nums">−{durationPct}% за длительность</p>
            ) : null}
            {cabinetPct !== null ? (
              <p className="tabular-nums">−{cabinetPct}% за число кабинетов</p>
            ) : null}
          </div>
        )}
      </section>

      {breakdown.isUpgrade && breakdown.credit > 0 ? (
        <SummaryLineItem
          label={`Зачёт за ${breakdown.creditDays} дн. текущей подписки`}
          amount={formatCurrencyRub(-breakdown.credit)}
          amountClassName="text-green-600!"
        />
      ) : null}

      {appliedPromo && breakdown.promoDiscount > 0 ? (
        <SummaryLineItem
          label={`Промокод ${appliedPromo.code}`}
          amount={
            appliedPromo.discountType === 'percent'
              ? `−${appliedPromo.discountValue}%`
              : formatCurrencyRub(-breakdown.promoDiscount)
          }
        />
      ) : null}
    </>
  );
};
