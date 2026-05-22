'use client';

import { useMemo } from 'react';
import type { BillingCabinet } from '@/entities/cabinet';
import type { PromoCode } from '@/entities/billing-promo';
import { classifyChange, type CabinetConfig } from '@/entities/tariff';
import { fullDaysUntilExpiry } from '../lib/cabinetSubscriptionUi';
import { draftFromCabinet } from '../lib/draftFromCabinet';
import type { TariffEditIntent } from '../lib/editModeSubscription';
import { useTariffEditPricing } from '../lib/useTariffEditPricing';
import { useCheckoutEligibility } from './CheckoutGuard';
import { SummaryPanelCheckout } from './SummaryPanelCheckout';
import { SummaryPanelConfigure } from './SummaryPanelConfigure';
import { SummaryPanelDokupka } from './SummaryPanelDokupka';
import { SummaryPanelEmpty } from './SummaryPanelEmpty';

const ASIDE_CLASS = 'sticky top-6 self-start rounded-2xl bg-white p-6 shadow-md';
const ASIDE_ERROR_CLASS =
  'sticky top-6 self-start rounded-2xl border border-danger-200 bg-danger-50! p-6 shadow-md';

interface Props {
  draft?: CabinetConfig;
  cabinet: BillingCabinet;
  allCabinets: BillingCabinet[];
  editIntent: TariffEditIntent;
  isViewMode?: boolean;
  workspaceId?: string;
  appliedPromo?: PromoCode | null;
  promoInput?: string;
  onPromoInputChange?: (value: string) => void;
  onPromoApply?: (promo: PromoCode) => void;
  onPromoClear?: () => void;
}

export const SummaryPanel = ({
  draft,
  cabinet,
  allCabinets,
  editIntent,
  isViewMode = false,
  workspaceId,
  appliedPromo = null,
  promoInput = '',
  onPromoInputChange,
  onPromoApply,
  onPromoClear,
}: Props) => {
  const effectiveDraft = useMemo(() => draft ?? draftFromCabinet(cabinet), [draft, cabinet]);

  const { pricing, isPending, isError, isDokupka, breakdown, inlineDokupka } = useTariffEditPricing(
    {
      draft: effectiveDraft,
      cabinet,
      allCabinets,
      editIntent,
      appliedPromo,
    },
  );

  const configureEligibility = useCheckoutEligibility(effectiveDraft, cabinet);
  const eligible = isDokupka ? (inlineDokupka?.subtotal ?? 0) > 0 : configureEligibility.eligible;
  const reason = isDokupka ? null : configureEligibility.reason;
  const displaySubtotal = isDokupka ? (inlineDokupka?.subtotal ?? 0) : (breakdown?.subtotal ?? 0);
  const totalLabel = isDokupka ? 'Итого к оплате' : 'Итого за период';

  const changeBannerProps = useMemo(() => {
    const sub = cabinet.activeSubscription;

    if (!sub || sub.status !== 'active') {
      return {
        classification: classifyChange(null, {
          tariff: effectiveDraft.tariff,
          durationDays: effectiveDraft.durationDays,
        }),
        daysRemaining: null as number | null,
        subscriptionEndIso: null as string | null,
      };
    }

    return {
      classification: classifyChange(
        { tariff: sub.tariff, durationDays: sub.durationDays },
        { tariff: effectiveDraft.tariff, durationDays: effectiveDraft.durationDays },
      ),
      daysRemaining: fullDaysUntilExpiry(sub.expires_at),
      subscriptionEndIso: sub.expires_at,
    };
  }, [cabinet.activeSubscription, effectiveDraft.durationDays, effectiveDraft.tariff]);

  if (isViewMode || !draft) {
    return <SummaryPanelEmpty />;
  }

  if (isError) {
    return (
      <aside className={ASIDE_ERROR_CLASS}>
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

  return (
    <aside className={ASIDE_CLASS}>
      <header>
        <h2 className="text-lg font-semibold text-gray-900">Итого</h2>
      </header>

      <div className="mt-4 space-y-4">
        {isDokupka && inlineDokupka ? (
          <SummaryPanelDokupka inline={inlineDokupka} />
        ) : (
          breakdown && (
            <SummaryPanelConfigure
              draft={draft}
              cabinet={cabinet}
              breakdown={breakdown}
              changeBannerProps={changeBannerProps}
              appliedPromo={appliedPromo}
              promoInput={promoInput}
              onPromoInputChange={onPromoInputChange ?? (() => {})}
              onPromoApply={onPromoApply ?? (() => {})}
              onPromoClear={onPromoClear ?? (() => {})}
            />
          )
        )}

        <SummaryPanelCheckout
          draft={draft}
          cabinet={cabinet}
          totalLabel={totalLabel}
          displaySubtotal={displaySubtotal}
          eligible={eligible}
          blockReason={reason}
          workspaceId={workspaceId}
          appliedPromo={isDokupka ? null : appliedPromo}
        />
      </div>
    </aside>
  );
};
