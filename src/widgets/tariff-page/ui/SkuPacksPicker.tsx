'use client';

import type { Dispatch } from 'react';
import { SKU_PACK_PRICES } from '@/app/api-mock/billing/_config/prices';
import type { BillingCabinet } from '@/entities/cabinet';
import type { CabinetConfig, SkuPackSize } from '@/entities/tariff';
import { ActivateTodayCheckbox } from '@/features/tariff-config';
import { formatCurrencyRub } from '@/utils/format';
import {
  activateTodaySkuPrice,
  isConfigurePurchaseFlow,
  minSkuQtyForSize,
} from '../lib/editModeSubscription';
import type { TariffEditIntent } from '../lib/editModeSubscription';
import { SKU_PACK_CHOOSER_ORDER } from '../lib/editModeQtyConstants';
import type { TariffPageAction } from '../model/types';
import { Stepper } from './Stepper';

interface Props {
  draft: CabinetConfig;
  cabinet: BillingCabinet;
  editIntent: TariffEditIntent;
  dispatch: Dispatch<TariffPageAction>;
}

function skuPackRowLabel(size: SkuPackSize): string {
  return `+${size} SKU`;
}

const IN_SUBSCRIPTION_BADGE_CLASS =
  'rounded-full bg-gray-100 px-2 py-0.5 text-2xs font-medium text-gray-600';

const ROWS = SKU_PACK_CHOOSER_ORDER.map((size) => ({
  size,
  label: skuPackRowLabel(size),
}));

export const SkuPacksPicker = ({ draft, cabinet, editIntent, dispatch }: Props) => {
  const showPurchaseFlow = isConfigurePurchaseFlow(draft, cabinet, editIntent);
  const sectionTitle = editIntent === 'dokupka' ? 'Докупить SKU-пакеты' : 'Дополнительные SKU';
  const sub = cabinet.activeSubscription;

  return (
    <div className="space-y-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <p className="text-sm font-semibold text-gray-900">{sectionTitle}</p>
      {!sub && (
        <p className="rounded-md border-l-[3px] border-warning bg-warning-light px-3 py-2 text-xs text-gray-700">
          SKU-пакеты идут по базовой цене — скидки на них не распространяются.
        </p>
      )}
      <ul className="divide-y divide-gray-100">
        {ROWS.map(({ size, label }) => {
          const qty = draft.skuPacks[size];
          const price = SKU_PACK_PRICES[size];
          const minQty = minSkuQtyForSize(draft, cabinet, size, editIntent);
          const subQty = sub?.sku_packs[size] ?? 0;
          const deltaQty = qty - subQty;
          const showActivate =
            showPurchaseFlow && sub !== null && sub.status === 'active' && deltaQty > 0;
          const activatePrice = showActivate
            ? activateTodaySkuPrice(cabinet, size, deltaQty)
            : undefined;

          const handleChange = (next: number) => {
            dispatch({ type: 'SET_SKU_PACK_QTY', size, qty: next });
          };

          const handleActivateToggle = () => {
            dispatch({ type: 'TOGGLE_ACTIVATE_SKU_TODAY', size });
          };

          return (
            <li
              key={size}
              className="flex flex-col gap-3 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-medium text-gray-900">{label}</p>
                  {subQty > 0 ? (
                    <span className={IN_SUBSCRIPTION_BADGE_CLASS}>В подписке: {subQty}</span>
                  ) : null}
                </div>
                <p className="text-sm tabular-nums text-gray-600">{formatCurrencyRub(price)}</p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <Stepper min={minQty} value={qty} onChange={handleChange} />
                {showActivate ? (
                  <ActivateTodayCheckbox
                    checked={draft.activateSkuPackToday[size]}
                    priceRub={activatePrice}
                    onToggle={handleActivateToggle}
                  />
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
