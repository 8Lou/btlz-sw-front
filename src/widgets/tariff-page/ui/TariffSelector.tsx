'use client';

import { useMemo } from 'react';
import type { Dispatch } from 'react';
import clsx from 'clsx';
import { Check } from 'lucide-react';
import { BASE_PRICES } from '@/app/api-mock/billing/_config/prices';
import type { BillingCabinet } from '@/entities/cabinet';
import {
  cabinetCountDiscount,
  durationDiscount,
  mapCabinetsForPricing,
  microBlockReason,
  TARIFF_FEATURES,
  TARIFF_NAMES,
  totalActiveProCabinets,
  usePricingConfig,
  type CabinetConfig,
} from '@/entities/tariff';
import { MICRO_REVENUE_LIMIT_90D } from '@/shared/config/billing';
import { formatCurrencyRub } from '@/utils/format';
import { draftFromCabinet } from '../lib/draftFromCabinet';
import type { TariffEditIntent } from '../lib/editModeSubscription';
import type { TariffPageAction } from '../model/types';
import { SectionLabel } from './SectionLabel';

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

interface TariffOfferCardProps {
  offerKey: OfferTariff;
  title: string;
  selected: boolean;
  isMicroDisabled: boolean;
  microBlockedReason: string | null;
  isCurrentTariff: boolean;
  isDowngrade: boolean;
  monthlyPrice: number;
  basePrice: number;
  durationPct: number;
  cabinetPct: number;
  onSelect: () => void;
}

const TariffOfferCard = ({
  offerKey,
  title,
  selected,
  isMicroDisabled,
  microBlockedReason,
  isCurrentTariff,
  isDowngrade,
  monthlyPrice,
  basePrice,
  durationPct,
  cabinetPct,
  onSelect,
}: TariffOfferCardProps) => {
  const disabled = isMicroDisabled || isDowngrade;
  const hasDiscount = durationPct + cabinetPct > 0;

  const handleClick = () => {
    if (disabled) return;

    onSelect();
  };

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={handleClick}
      title={
        isDowngrade
          ? 'Для смены на этот тариф свяжитесь с менеджером @X10_support_bot'
          : isMicroDisabled && microBlockedReason
            ? `Превышен лимит выручки: ${microBlockedReason}`
            : isCurrentTariff
              ? 'Кликните, чтобы продлить текущий тариф'
              : undefined
      }
      className={clsx(
        'relative w-full rounded-xl border-2 p-4 text-left transition-all duration-150',
        selected && !disabled && 'border-primary-500 bg-primary-light',
        !selected &&
          !disabled &&
          'cursor-pointer border-gray-300 bg-white hover:border-primary-200',
        disabled && 'cursor-not-allowed border-gray-300 bg-gray-100 opacity-60',
      )}
    >
      {selected && !disabled ? (
        <div className="absolute top-3.5 right-3.5 flex size-[22px] items-center justify-center rounded-full bg-primary-500 text-white">
          <Check size={14} strokeWidth={3} aria-hidden />
        </div>
      ) : null}
      {isCurrentTariff && !selected ? (
        <div className="absolute top-3.5 right-3.5 rounded-full bg-gray-200 px-2 py-0.5 text-[11px] font-medium text-gray-600">
          Текущий
        </div>
      ) : null}

      <div className="mb-1.5 pr-8 text-lg font-semibold text-gray-900">{title}</div>

      <div className="mb-1 text-2xl font-bold text-gray-900">
        {formatCurrencyRub(monthlyPrice)}
        <span className="ml-1 text-[13px] font-normal text-gray-500">/ мес.</span>
      </div>

      <div className="mb-2.5 flex min-h-[22px] flex-wrap items-center gap-1.5 text-xs text-gray-500">
        {hasDiscount ? (
          <>
            <del>{formatCurrencyRub(basePrice)}</del>
            {durationPct > 0 ? (
              <span className="rounded bg-success-light px-1.5 py-0.5 font-semibold text-success">
                −{durationPct}% за период
              </span>
            ) : null}
            {cabinetPct > 0 ? (
              <span className="rounded bg-success-light px-1.5 py-0.5 font-semibold text-success">
                −{cabinetPct}% за кабинеты
              </span>
            ) : null}
          </>
        ) : null}
      </div>

      <ul className="space-y-1 text-[13px] text-gray-700">
        {TARIFF_FEATURES[offerKey].map((line) => (
          <li key={line} className="flex gap-2">
            <span className="text-primary-500" aria-hidden>
              ·
            </span>
            <span>{line}</span>
          </li>
        ))}
      </ul>
      {isMicroDisabled && microBlockedReason ? (
        <p className="mt-3 text-xs text-danger-600">Микро недоступен: {microBlockedReason}</p>
      ) : null}
    </button>
  );
};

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
