'use client';

import type { Dispatch } from 'react';
import clsx from 'clsx';
import { CheckCircle2 } from 'lucide-react';
import { BASE_PRICES } from '@/app/api-mock/billing/_config/prices';
import type { BillingCabinet } from '@/entities/cabinet';
import {
  microBlockReason,
  TARIFF_FEATURES,
  usePricingConfig,
  type CabinetConfig,
} from '@/entities/tariff';
import { MICRO_REVENUE_LIMIT_90D } from '@/shared/config/billing';
import { formatCurrencyRub } from '@/utils/format';
import type { TariffEditIntent } from '../lib/editModeSubscription';
import type { TariffPageAction } from '../model/types';

type OfferTariff = 'micro' | 'pro';

const TARIFF_OFFERS: { key: OfferTariff; title: string }[] = [
  { key: 'micro', title: 'Micro' },
  { key: 'pro', title: 'Pro' },
];

interface Props {
  cabinet: BillingCabinet;
  draft: CabinetConfig;
  editIntent: TariffEditIntent;
  dispatch: Dispatch<TariffPageAction>;
}

function isOfferSelected(draftTariff: CabinetConfig['tariff'], offer: OfferTariff): boolean {
  if (draftTariff === offer) return true;

  return draftTariff === 'trial' && offer === 'micro';
}

export const TariffSelector = ({ cabinet, draft, editIntent, dispatch }: Props) => {
  const { data: pricing } = usePricingConfig();
  const microLimit = pricing?.microRevenueLimit90d ?? MICRO_REVENUE_LIMIT_90D;
  const microBlockedReason = microBlockReason(cabinet, { microRevenueLimit90d: microLimit });

  if (editIntent === 'dokupka') return null;

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {TARIFF_OFFERS.map(({ key, title }) => {
        const selected = isOfferSelected(draft.tariff, key);
        const isMicroDisabled = key === 'micro' && microBlockedReason !== null;
        const sub = cabinet.activeSubscription;
        const isExplicitRenewal = sub?.status === 'active' && sub.tariff === key;

        const handleClick = () => {
          if (isMicroDisabled) return;

          dispatch({
            type: 'SET_TARIFF',
            tariff: key,
            explicitRenewal: isExplicitRenewal,
          });
        };

        return (
          <button
            key={key}
            type="button"
            disabled={isMicroDisabled}
            onClick={handleClick}
            className={clsx(
              'relative flex h-full flex-col rounded-xl bg-white p-5 text-left shadow-sm transition-colors',
              {
                'border-2 border-primary-500': selected,
                'border border-gray-200 hover:border-gray-300': !selected,
                'cursor-not-allowed opacity-60': isMicroDisabled,
              },
            )}
          >
            {selected && (
              <CheckCircle2
                className="absolute right-4 top-4 size-5 text-primary-500"
                aria-hidden
              />
            )}
            <h3 className="pr-8 text-lg font-semibold text-gray-900">{title}</h3>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-gray-900">
              {formatCurrencyRub(BASE_PRICES[key])}
              <span className="text-sm font-normal text-gray-500"> / мес</span>
            </p>
            <ul className="mt-4 space-y-2 text-sm text-gray-700">
              {TARIFF_FEATURES[key].map((line) => (
                <li key={line} className="flex gap-2">
                  <span className="text-primary-500" aria-hidden>
                    ·
                  </span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
            {isMicroDisabled && microBlockedReason && (
              <p className="mt-3 text-xs text-danger-600">Micro недоступен: {microBlockedReason}</p>
            )}
          </button>
        );
      })}
    </div>
  );
};
