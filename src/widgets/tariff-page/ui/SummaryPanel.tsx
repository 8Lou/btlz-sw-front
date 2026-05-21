'use client';

import { useMemo, useState } from 'react';
import type { BillingCabinet } from '@/entities/cabinet';
import type { PromoCode } from '@/entities/billing-promo';
import {
  calcCabinet,
  calcInlineDokupka,
  classifyChange,
  mapCabinetsForPricing,
  totalActiveProCabinets,
  usePricingConfig,
  type CabinetConfig,
  type ModuleKey,
} from '@/entities/tariff';
import { CheckoutButton } from '@/features/checkout-card/ui/CheckoutButton';
import { PromoCodeInput } from '@/features/checkout-card/ui/PromoCodeInput';
import {
  PaymentMethodPicker,
  type CheckoutPaymentMethod,
} from '@/features/checkout-card/ui/PaymentMethodPicker';
import { formatCurrencyRub } from '@/utils/format';
import { fullDaysUntilExpiry, tariffTitle } from '../lib/cabinetSubscriptionUi';
import { draftFromCabinet } from '../lib/draftFromCabinet';
import { ChangeBanner } from './ChangeBanner';
import { useCheckoutEligibility } from './CheckoutGuard';
import { SummaryLineItem } from './SummaryLineItem';

const SECTION_HEADING_CLASS = 'text-xs font-semibold uppercase tracking-wide text-gray-500';

const MODULE_LABEL: Record<ModuleKey, string> = {
  gem: 'Gem',
  fin: 'Fin',
};

interface Props {
  draft: CabinetConfig;
  cabinet: BillingCabinet;
  allCabinets: BillingCabinet[];
  workspaceId?: string;
  appliedPromo: PromoCode | null;
  promoInput: string;
  onPromoInputChange: (value: string) => void;
  onPromoApply: (promo: PromoCode) => void;
  onPromoClear: () => void;
}

export const SummaryPanel = ({
  draft,
  cabinet,
  allCabinets,
  workspaceId,
  appliedPromo,
  promoInput,
  onPromoInputChange,
  onPromoApply,
  onPromoClear,
}: Props) => {
  const { data: pricing, isPending, isError } = usePricingConfig();
  const [paymentMethod, setPaymentMethod] = useState<CheckoutPaymentMethod>('card');
  const configs = useMemo(
    () => allCabinets.map((c) => (c.sid === draft.cabinetId ? draft : draftFromCabinet(c))),
    [allCabinets, draft],
  );

  const pricingCabinets = useMemo(() => mapCabinetsForPricing(allCabinets), [allCabinets]);

  const totalPro = useMemo(
    () => totalActiveProCabinets(configs, pricingCabinets),
    [configs, pricingCabinets],
  );

  const pricingCabinetForDraft = useMemo(
    () => pricingCabinets.find((c) => c.sid === draft.cabinetId),
    [pricingCabinets, draft.cabinetId],
  );

  const activeSubscriptionForCredit = useMemo(() => {
    if (cabinet.activeSubscription?.status !== 'active') return null;

    return pricingCabinetForDraft?.activeSubscription ?? null;
  }, [cabinet.activeSubscription?.status, pricingCabinetForDraft]);

  const breakdown = useMemo(() => {
    if (!pricing) return null;

    return calcCabinet(
      draft,
      {
        pricing,
        activeSubscription: activeSubscriptionForCredit,
        totalActiveProCabinets: totalPro,
      },
      appliedPromo,
    );
  }, [draft, pricing, totalPro, activeSubscriptionForCredit, appliedPromo]);

  const inlineDokupka = useMemo(() => {
    if (!pricing || !pricingCabinetForDraft) return null;

    return calcInlineDokupka({
      config: draft,
      cabinet: pricingCabinetForDraft,
      durationDays: draft.durationDays,
      pricing,
    });
  }, [draft, pricing, pricingCabinetForDraft]);

  const { eligible, reason } = useCheckoutEligibility(draft, cabinet);

  const changeBannerProps = useMemo(() => {
    const sub = cabinet.activeSubscription;

    if (!sub || sub.status !== 'active') {
      return {
        classification: classifyChange(null, {
          tariff: draft.tariff,
          durationDays: draft.durationDays,
        }),
        daysRemaining: null as number | null,
        subscriptionEndIso: null as string | null,
      };
    }

    return {
      classification: classifyChange(
        { tariff: sub.tariff, durationDays: sub.durationDays },
        { tariff: draft.tariff, durationDays: draft.durationDays },
      ),
      daysRemaining: fullDaysUntilExpiry(sub.expires_at),
      subscriptionEndIso: sub.expires_at,
    };
  }, [
    cabinet.activeSubscription?.id,
    cabinet.activeSubscription?.durationDays,
    cabinet.activeSubscription?.expires_at,
    cabinet.activeSubscription?.status,
    cabinet.activeSubscription?.tariff,
    draft.durationDays,
    draft.tariff,
  ]);

  if (isError) {
    return (
      <aside className="sticky top-4 self-start rounded-xl border border-danger-200 bg-danger-50 p-4 shadow-sm">
        <p className="text-sm text-danger-700">Не удалось загрузить тарифы.</p>
      </aside>
    );
  }

  if (isPending || !pricing || !breakdown) {
    return (
      <aside className="sticky top-4 self-start rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <p className="text-sm text-gray-500">Загрузка тарифов…</p>
      </aside>
    );
  }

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
    <aside className="sticky top-4 self-start rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <header>
        <h2 className="text-base font-semibold text-gray-900">Расчёт</h2>
        <p className="mt-0.5 text-xs text-gray-500">{cabinet.name}</p>
      </header>

      <div className="mt-4 space-y-4">
        <ChangeBanner
          classification={changeBannerProps.classification}
          daysRemaining={changeBannerProps.daysRemaining}
          subscriptionEndIso={changeBannerProps.subscriptionEndIso}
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

        {breakdown.activateTodayTotal > 0 ? (
          <section className="space-y-2">
            <h3 className={SECTION_HEADING_CLASS}>Активация с сегодня</h3>
            <div className="space-y-2">
              {breakdown.activateTodayModules.map(({ key, days, total }) => (
                <SummaryLineItem
                  key={key}
                  label={`${MODULE_LABEL[key]} (${days} дн.)`}
                  amount={formatCurrencyRub(total)}
                />
              ))}
              {breakdown.activateTodaySkuPacks.map(({ size, qty, days, total }) => (
                <SummaryLineItem
                  key={size}
                  label={`SKU +${size} × ${qty} (${days} дн.)`}
                  amount={formatCurrencyRub(total)}
                />
              ))}
              {breakdown.activateTodayExtraUsersTotal > 0 ? (
                <SummaryLineItem
                  label={`Доп. пользователи +${breakdown.activateTodayExtraUsersDelta}`}
                  amount={formatCurrencyRub(breakdown.activateTodayExtraUsersTotal)}
                />
              ) : null}
            </div>
          </section>
        ) : null}

        {inlineDokupka ? (
          <section className="space-y-2">
            <h3 className={SECTION_HEADING_CLASS}>Докупка к подписке</h3>
            <div className="space-y-2">
              {inlineDokupka.modules.map(({ key, days, total }) => (
                <SummaryLineItem
                  key={key}
                  label={`${MODULE_LABEL[key]} (${days} дн.)`}
                  amount={formatCurrencyRub(total)}
                />
              ))}
              {inlineDokupka.skuPacks.map(({ size, qty, total }) => (
                <SummaryLineItem
                  key={size}
                  label={`SKU +${size} × ${qty}`}
                  amount={formatCurrencyRub(total)}
                />
              ))}
              {inlineDokupka.extraUsersTotal > 0 ? (
                <SummaryLineItem
                  label={`Доп. пользователи +${inlineDokupka.extraUsersDelta}`}
                  amount={formatCurrencyRub(inlineDokupka.extraUsersTotal)}
                />
              ) : null}
              {inlineDokupka.bundledTariffPrice > 0 ? (
                <SummaryLineItem
                  label="Продление тарифа (бандл)"
                  amount={formatCurrencyRub(inlineDokupka.bundledTariffPrice)}
                />
              ) : null}
            </div>
          </section>
        ) : null}

        <div className="space-y-4 border-t border-gray-200 pt-4">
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
              amountClassName="text-green-600"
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

          <div className="flex items-start justify-between gap-4 text-base font-semibold text-gray-900">
            <span>Итого за период</span>
            <span className="shrink-0 tabular-nums">{formatCurrencyRub(breakdown.subtotal)}</span>
          </div>

          <PaymentMethodPicker value={paymentMethod} onChange={setPaymentMethod} />
          <CheckoutButton
            draft={draft}
            cabinet={cabinet}
            eligible={eligible}
            blockReason={reason}
            paymentMethod={paymentMethod}
            workspaceId={workspaceId}
            appliedPromo={appliedPromo}
          />
        </div>
      </div>
    </aside>
  );
};
