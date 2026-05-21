'use client';

import { useMemo } from 'react';
import type { BillingCabinet } from '@/entities/cabinet';
import type { PromoCode } from '@/entities/billing-promo';
import { classifyChange, type CabinetConfig } from '@/entities/tariff';
import { fullDaysUntilExpiry } from '../lib/cabinetSubscriptionUi';
import type { TariffEditIntent } from '../lib/editModeSubscription';
import { useTariffEditPricing } from '../lib/useTariffEditPricing';
import { useCheckoutEligibility } from './CheckoutGuard';
import { SummaryPanelCheckout } from './SummaryPanelCheckout';
import { SummaryPanelConfigure } from './SummaryPanelConfigure';
import { SummaryPanelDokupka } from './SummaryPanelDokupka';

interface Props {
  draft: CabinetConfig;
  cabinet: BillingCabinet;
  allCabinets: BillingCabinet[];
  editIntent: TariffEditIntent;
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
  editIntent,
  workspaceId,
  appliedPromo,
  promoInput,
  onPromoInputChange,
  onPromoApply,
  onPromoClear,
}: Props) => {
  const { pricing, isPending, isError, isDokupka, breakdown, inlineDokupka } = useTariffEditPricing({
    draft,
    cabinet,
    allCabinets,
    editIntent,
    appliedPromo,
  });

  const configureEligibility = useCheckoutEligibility(draft, cabinet);
  const eligible = isDokupka ? (inlineDokupka?.subtotal ?? 0) > 0 : configureEligibility.eligible;
  const reason = isDokupka ? null : configureEligibility.reason;
  const displaySubtotal = isDokupka ? (inlineDokupka?.subtotal ?? 0) : (breakdown?.subtotal ?? 0);
  const totalLabel = isDokupka ? 'Итого к оплате' : 'Итого за период';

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

  if (isPending || !pricing) {
    return (
      <aside className="sticky top-4 self-start rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <p className="text-sm text-gray-500">Загрузка тарифов…</p>
      </aside>
    );
  }

  if (isDokupka && !inlineDokupka) {
    return (
      <aside className="sticky top-4 self-start rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <p className="text-sm text-gray-500">Добавьте модули, SKU или доступы для расчёта.</p>
      </aside>
    );
  }

  if (!isDokupka && !breakdown) {
    return (
      <aside className="sticky top-4 self-start rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <p className="text-sm text-gray-500">Загрузка тарифов…</p>
      </aside>
    );
  }

  return (
    <aside className="sticky top-4 self-start rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <header>
        <h2 className="text-base font-semibold text-gray-900">Расчёт</h2>
        <p className="mt-0.5 text-xs text-gray-500">{cabinet.name}</p>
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
              onPromoInputChange={onPromoInputChange}
              onPromoApply={onPromoApply}
              onPromoClear={onPromoClear}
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
