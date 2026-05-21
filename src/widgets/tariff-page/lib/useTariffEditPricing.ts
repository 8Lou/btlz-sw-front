import { useMemo } from 'react';
import type { PromoCode } from '@/entities/billing-promo';
import type { BillingCabinet } from '@/entities/cabinet';
import {
  calcCabinet,
  calcInlineDokupka,
  mapCabinetsForPricing,
  totalActiveProCabinets,
  usePricingConfig,
  type CabinetConfig,
} from '@/entities/tariff';
import { draftFromCabinet } from './draftFromCabinet';
import type { TariffEditIntent } from './editModeSubscription';
import { pricingCabinetForEdit } from './editModeSubscription';

interface Params {
  draft: CabinetConfig;
  cabinet: BillingCabinet;
  allCabinets: BillingCabinet[];
  editIntent: TariffEditIntent;
  appliedPromo: PromoCode | null;
}

export const useTariffEditPricing = ({
  draft,
  cabinet,
  allCabinets,
  editIntent,
  appliedPromo,
}: Params) => {
  const { data: pricing, isPending, isError } = usePricingConfig();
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

    const pricingCabinet = pricingCabinetForDraft ?? pricingCabinetForEdit(cabinet);

    if (!pricingCabinet) return null;

    return calcInlineDokupka({
      config: draft,
      cabinet: pricingCabinet,
      durationDays: draft.durationDays,
      pricing,
    });
  }, [draft, pricing, cabinet, isDokupka, pricingCabinetForDraft]);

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

  return {
    pricing,
    isPending,
    isError,
    isDokupka,
    breakdown,
    inlineDokupka,
    activeSubscriptionForCredit,
  };
};
