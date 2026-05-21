'use client';

import { useMemo } from 'react';
import type { Dispatch } from 'react';
import { BASE_PRICES } from '@/app/api-mock/billing/_config/prices';
import type { BillingCabinet } from '@/entities/cabinet';
import {
  cabinetCountDiscount,
  durationDiscount,
  mapCabinetsForPricing,
  microBlockReason,
  TARIFF_NAMES,
  totalActiveProCabinets,
  usePricingConfig,
  type CabinetConfig,
} from '@/entities/tariff';
import { MICRO_REVENUE_LIMIT_90D } from '@/shared/config/billing';
import { draftFromCabinet } from '../lib/draftFromCabinet';
import type { TariffEditIntent } from '../lib/editModeSubscription';
import type { TariffPageAction } from '../model/types';
import { SectionLabel } from './SectionLabel';
import { TariffOfferCard } from './TariffOfferCard';

type OfferTariff = 'micro' | 'pro';

const TARIFF_OFFERS: { key: OfferTariff; title: string }[] = [
  { key: 'micro', title: TARIFF_NAMES.micro },
  { key: 'pro', title: TARIFF_NAMES.pro },
];

interface Props {
  cabinet: BillingCabinet;
  draft: CabinetConfig;
  allCabinets: BillingCabinet[];
  editIntent: TariffEditIntent;
  dispatch: Dispatch<TariffPageAction>;
}

function isOfferSelected(draftTariff: CabinetConfig['tariff'], offer: OfferTariff): boolean {
  if (draftTariff === offer) return true;

  return draftTariff === 'trial' && offer === 'micro';
}

export const TariffSelector = ({ cabinet, draft, allCabinets, editIntent, dispatch }: Props) => {
  const { data: pricing } = usePricingConfig();
  const microLimit = pricing?.microRevenueLimit90d ?? MICRO_REVENUE_LIMIT_90D;
  const microBlockedReason = microBlockReason(cabinet, { microRevenueLimit90d: microLimit });

  const configs = useMemo(
    () => allCabinets.map((c) => (c.sid === draft.cabinetId ? draft : draftFromCabinet(c))),
    [allCabinets, draft],
  );

  const pricingCabinets = useMemo(() => mapCabinetsForPricing(allCabinets), [allCabinets]);

  const totalPro = useMemo(
    () => totalActiveProCabinets(configs, pricingCabinets),
    [configs, pricingCabinets],
  );

  if (editIntent === 'dokupka') return null;

  const sub = cabinet.activeSubscription;

  return (
    <div>
      <SectionLabel>Тариф</SectionLabel>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {TARIFF_OFFERS.map(({ key, title }) => {
          const selected = isOfferSelected(draft.tariff, key);
          const isMicroDisabled = key === 'micro' && microBlockedReason !== null;
          const isExplicitRenewal = sub?.status === 'active' && sub.tariff === key;
          const isDowngrade = sub?.tariff === 'pro' && key === 'micro';
          const isCurrentTariff = sub?.status === 'active' && sub.tariff === key;

          const base = BASE_PRICES[key];
          const dDisc = pricing ? durationDiscount(pricing, key, draft.durationDays) : 0;
          const cDisc = pricing && key === 'pro' ? cabinetCountDiscount(pricing, totalPro) : 0;
          const monthly = Math.round(base * (1 - dDisc - cDisc));

          const handleSelect = () => {
            if (isMicroDisabled) return;

            dispatch({
              type: 'SET_TARIFF',
              tariff: key,
              explicitRenewal: isExplicitRenewal,
            });
          };

          return (
            <TariffOfferCard
              key={key}
              offerKey={key}
              title={title}
              selected={selected}
              isMicroDisabled={isMicroDisabled}
              microBlockedReason={microBlockedReason}
              isCurrentTariff={isCurrentTariff}
              isDowngrade={isDowngrade}
              monthlyPrice={monthly}
              basePrice={base}
              durationPct={Math.round(dDisc * 100)}
              cabinetPct={Math.round(cDisc * 100)}
              onSelect={handleSelect}
            />
          );
        })}
      </div>
    </div>
  );
};
