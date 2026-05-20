'use client';

import { useMemo, useState } from 'react';
import type { BillingCabinet } from '@/entities/cabinet';
import type { PromoCode } from '@/entities/billing-promo';
import {
  calcCabinet,
  calcInlineDokupka,
  classifyChange,
  mapCabinetsForPricing,
  MODULE_NAMES,
  totalActiveProCabinets,
  usePricingConfig,
  type CabinetConfig,
} from '@/entities/tariff';
import { TG_BOT_LINK } from '@/shared/consts/tg-bot';
import { CheckoutButton } from '@/features/checkout-card/ui/CheckoutButton';
import { PromoCodeInput } from '@/features/checkout-card/ui/PromoCodeInput';
import {
  PaymentMethodPicker,
  type CheckoutPaymentMethod,
} from '@/features/checkout-card/ui/PaymentMethodPicker';
import { formatCurrencyRub } from '@/utils/format';
import { fullDaysUntilExpiry, tariffTitle } from '../lib/cabinetSubscriptionUi';
import { draftFromCabinet } from '../lib/draftFromCabinet';
import type { TariffEditIntent } from '../lib/editModeSubscription';
import { pricingCabinetForEdit } from '../lib/editModeSubscription';
import { ChangeBanner } from './ChangeBanner';
import { useCheckoutEligibility } from './CheckoutGuard';
import { SummaryActivateTodayLines } from './SummaryActivateTodayLines';
import { SummaryDokupkaLines } from './SummaryDokupkaLines';
import { SummaryLineItem } from './SummaryLineItem';
import { SummaryPanelEmpty } from './SummaryPanelEmpty';

const SECTION_HEADING_CLASS = 'text-xs font-semibold uppercase tracking-wide text-gray-500';

const ASIDE_CLASS = 'sticky top-6 self-start rounded-2xl bg-white p-6 shadow-md';

const DOKUPKA_BANNER_CLASS =
  'rounded-lg border-l-[3px] border-primary-500 bg-primary-light px-3 py-2.5 text-sm text-gray-800';

interface Props {
  draft?: CabinetConfig;
  cabinet: BillingCabinet;
  allCabinets: BillingCabinet[];
  editIntent?: TariffEditIntent;
  isViewMode?: boolean;
  workspaceId?: string;
  appliedPromo?: PromoCode | null;
  promoInput?: string;
  onPromoInputChange?: (value: string) => void;
  onPromoApply?: (promo: PromoCode) => void;
  onPromoClear?: () => void;
}

interface CheckoutProps extends Omit<Props, 'draft' | 'isViewMode'> {
  draft: CabinetConfig;
}

export const SummaryPanel = (props: Props) => {
  if (props.isViewMode || !props.draft) {
    return <SummaryPanelEmpty />;
  }

  return <SummaryPanelCheckout {...props} draft={props.draft} />;
};

const SummaryPanelCheckout = ({
  draft,
  cabinet,
  allCabinets,
  editIntent = 'configure',
  workspaceId,
  appliedPromo = null,
  promoInput = '',
  onPromoInputChange,
  onPromoApply,
  onPromoClear,
}: CheckoutProps) => {
  const { data: pricing, isPending, isError } = usePricingConfig();
  const [paymentMethod, setPaymentMethod] = useState<CheckoutPaymentMethod>('card');
  const isDokupka = editIntent === 'dokupka';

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

  const inlineDokupka = useMemo(() => {
    if (!pricing || !isDokupka) return null;

    return calcInlineDokupka(draft, pricingCabinetForEdit(cabinet), draft.durationDays, pricing);
  }, [draft, pricing, cabinet, isDokupka]);

  const breakdown = useMemo(() => {
    if (!pricing || isDokupka) return null;

    return calcCabinet(
      draft,
      {
        pricing,
        activeSubscription: activeSubscriptionForCredit,
        totalActiveProCabinets: totalPro,
      },
      appliedPromo,
    );
  }, [draft, pricing, totalPro, activeSubscriptionForCredit, appliedPromo, isDokupka]);

  const configureEligibility = useCheckoutEligibility(draft, cabinet);
  const eligible = isDokupka ? (inlineDokupka?.subtotal ?? 0) > 0 : configureEligibility.eligible;
  const reason = isDokupka ? null : configureEligibility.reason;
  const displaySubtotal = isDokupka ? (inlineDokupka?.subtotal ?? 0) : (breakdown?.subtotal ?? 0);

  const changeBannerProps = useMemo(() => {
    const sub = cabinet.activeSubscription;

    if (isDokupka) {
      return {
        classification: classifyChange(null, {
          tariff: draft.tariff,
          durationDays: draft.durationDays,
        }),
        daysRemaining: sub ? fullDaysUntilExpiry(sub.expires_at) : null,
        subscriptionEndIso: sub?.expires_at ?? null,
        isDokupkaMode: true,
      };
    }

    if (!sub || sub.status !== 'active') {
      return {
        classification: classifyChange(null, {
          tariff: draft.tariff,
          durationDays: draft.durationDays,
        }),
        daysRemaining: null as number | null,
        subscriptionEndIso: null as string | null,
        isDokupkaMode: false,
      };
    }

    return {
      classification: classifyChange(
        { tariff: sub.tariff, durationDays: sub.durationDays },
        { tariff: draft.tariff, durationDays: draft.durationDays },
      ),
      daysRemaining: fullDaysUntilExpiry(sub.expires_at),
      subscriptionEndIso: sub.expires_at,
      isDokupkaMode: false,
    };
  }, [
    cabinet.activeSubscription?.id,
    cabinet.activeSubscription?.durationDays,
    cabinet.activeSubscription?.expires_at,
    cabinet.activeSubscription?.status,
    cabinet.activeSubscription?.tariff,
    draft.durationDays,
    draft.tariff,
    isDokupka,
  ]);

  if (isError) {
    return (
      <aside className={`${ASIDE_CLASS} border border-danger-200 bg-danger-50!`}>
        <p className="text-sm text-danger-700">Не удалось загрузить тарифы.</p>
      </aside>
    );
  }

  if (isPending || !pricing) {
    return (
      <aside className={ASIDE_CLASS}>
        <p className="text-sm text-gray-500">Загрузка тарифов…</p>
      </aside>
    );
  }

  if (isDokupka && !inlineDokupka) {
    return (
      <aside className={ASIDE_CLASS}>
        <h3 className="mb-2 text-lg font-semibold text-gray-900">Итого</h3>
        <p className="text-sm text-gray-500">Добавьте модули, SKU или доступы для расчёта.</p>
        <div className="mt-4 border-t border-gray-200 pt-4">
          <a
            href={TG_BOT_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="block w-full rounded-lg border border-gray-300 py-2 text-center text-sm font-medium text-gray-700 transition-colors hover:border-gray-400 hover:bg-gray-50"
          >
            Связаться с менеджером
          </a>
        </div>
      </aside>
    );
  }

  if (!isDokupka && !breakdown) {
    return (
      <aside className={ASIDE_CLASS}>
        <p className="text-sm text-gray-500">Загрузка тарифов…</p>
      </aside>
    );
  }

  const durationPct =
    !isDokupka && draft.tariff === 'pro' && breakdown && breakdown.durationDiscount > 0
      ? Math.round(breakdown.durationDiscount * 100)
      : null;

  const cabinetPct =
    !isDokupka && draft.tariff === 'pro' && breakdown && breakdown.cabinetDiscount > 0
      ? Math.round(breakdown.cabinetDiscount * 100)
      : null;

  const modulesSection =
    breakdown && breakdown.modules.length === 0 ? (
      <p className="text-sm text-gray-500">Нет включённых</p>
    ) : (
      <div className="space-y-2">
        {breakdown?.modules.map(({ key, gross, discounted }) => (
          <SummaryLineItem
            key={key}
            label={MODULE_NAMES[key]}
            amount={formatCurrencyRub(discounted)}
            struckAmount={gross !== discounted ? formatCurrencyRub(gross) : undefined}
          />
        ))}
      </div>
    );

  const handlePromoInputChange = (value: string) => {
    onPromoInputChange?.(value);
  };

  const handlePromoApply = (promo: PromoCode) => {
    onPromoApply?.(promo);
  };

  const handlePromoClear = () => {
    onPromoClear?.();
  };

  return (
    <aside className={ASIDE_CLASS}>
      <header>
        <h2 className="text-lg font-semibold text-gray-900">Итого</h2>
      </header>

      <div className="mt-4 space-y-4">
        {isDokupka ? (
          <p className={DOKUPKA_BANNER_CLASS}>
            <span className="font-semibold text-primary-700">Докупка к текущей подписке.</span>{' '}
            Подключайте модули и расширяйте лимиты до конца оплаченного периода.
          </p>
        ) : (
          <ChangeBanner
            classification={changeBannerProps.classification}
            daysRemaining={changeBannerProps.daysRemaining}
            subscriptionEndIso={changeBannerProps.subscriptionEndIso}
            explicitRenewal={draft.explicitRenewal}
          />
        )}

        {!isDokupka ? (
          <PromoCodeInput
            value={promoInput}
            onChange={handlePromoInputChange}
            onApply={handlePromoApply}
            onClear={handlePromoClear}
            cabinetId={cabinet.id}
          />
        ) : null}

        {isDokupka && inlineDokupka ? (
          <SummaryDokupkaLines inline={inlineDokupka} />
        ) : (
          breakdown && (
            <>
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
            </>
          )
        )}

        <div className="space-y-4 border-t border-gray-200 pt-4">
          {!isDokupka && breakdown ? (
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
          ) : null}

          {!isDokupka && breakdown?.isUpgrade && breakdown.credit > 0 ? (
            <SummaryLineItem
              label={`Зачёт за ${breakdown.creditDays} дн. текущей подписки`}
              amount={formatCurrencyRub(-breakdown.credit)}
              amountClassName="text-green-600!"
            />
          ) : null}

          {!isDokupka && appliedPromo && breakdown && breakdown.promoDiscount > 0 ? (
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
            <span>{isDokupka ? 'Итого к оплате' : 'Итого за период'}</span>
            <span className="shrink-0 tabular-nums">{formatCurrencyRub(displaySubtotal)}</span>
          </div>

          <PaymentMethodPicker value={paymentMethod} onChange={setPaymentMethod} />
          <CheckoutButton
            draft={draft}
            cabinet={cabinet}
            eligible={eligible}
            blockReason={reason}
            paymentMethod={paymentMethod}
            workspaceId={workspaceId}
            appliedPromo={isDokupka ? null : appliedPromo}
          />
          <a
            href={TG_BOT_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="block text-center text-xs text-gray-500 transition-colors hover:text-primary-500"
          >
            Связаться с менеджером
          </a>
        </div>
      </div>
    </aside>
  );
};
