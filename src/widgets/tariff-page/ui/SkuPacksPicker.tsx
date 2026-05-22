'use client';

import type { Dispatch } from 'react';
import { SKU_PACK_PRICES } from '@/app/api-mock/billing/_config/prices';
import type { BillingCabinet } from '@/entities/cabinet';
import type { CabinetConfig, SkuPackSize } from '@/entities/tariff';
import { previewActivateTodaySkuRub, usePricingConfig } from '@/entities/tariff';
import { ActivateTodayCheckbox } from '@/features/tariff-config';
import { formatCurrencyRub } from '@/utils/format';
import { IN_SUBSCRIPTION_BADGE_CLASS } from '../lib/labels';
import {
  isConfigurePurchaseFlow,
  minSkuQtyForSize,
  subscriptionDaysRemaining,
} from '../lib/editModeSubscription';
import type { TariffEditIntent } from '../lib/editModeSubscription';
import { MIN_OPTION_LINE_QTY, SKU_PACK_CHOOSER_ORDER } from '../lib/editModeQtyConstants';
import type { TariffPageAction } from '../model/types';
import { SectionLabel } from './SectionLabel';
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

const ROWS = SKU_PACK_CHOOSER_ORDER.map((size) => ({
  size,
  label: skuPackRowLabel(size),
}));

export const SkuPacksPicker = ({ draft, cabinet, editIntent, dispatch }: Props) => {
  const { data: pricing } = usePricingConfig();
  const showPurchaseFlow = isConfigurePurchaseFlow(draft, cabinet, editIntent);
  const sectionTitle = editIntent === 'dokupka' ? 'Докупить SKU-пакеты' : 'Доп. SKU-пакеты';
  const sub = cabinet.activeSubscription;
  const showNewPurchaseWarning = !sub && showPurchaseFlow;
  const activateTodayDays = subscriptionDaysRemaining(cabinet);

  const handleChange = (size: SkuPackSize, next: number) => {
    dispatch({ type: 'SET_SKU_PACK_QTY', size, qty: next });
  };

  const handleActivateToggle = (size: SkuPackSize) => {
    dispatch({ type: 'TOGGLE_ACTIVATE_SKU_TODAY', size });
  };

  return (
    <div>
      <SectionLabel>{sectionTitle}</SectionLabel>
      {showNewPurchaseWarning ? (
        <div className="mb-2.5 rounded-md border-l-[3px] border-warning bg-warning-light px-3 py-2 text-xs text-gray-700">
          SKU-пакеты идут по базовой цене — скидки на них не распространяются.
        </div>
      ) : null}
      <ul className="flex flex-col gap-2">
        {ROWS.map(({ size, label }) => {
          const qty = draft.skuPacks[size];
          const price = SKU_PACK_PRICES[size];
          const minQty = minSkuQtyForSize(draft, cabinet, size, editIntent);
          const subQty = sub?.sku_packs[size] ?? 0;
          const deltaQty = qty - subQty;
          const showActivate =
            showPurchaseFlow && sub !== null && sub.status === 'active' && deltaQty > 0;
          const previewRub =
            showActivate && pricing && activateTodayDays !== null && activateTodayDays > 0
              ? previewActivateTodaySkuRub(pricing, activateTodayDays, size, deltaQty)
              : 0;
          const activatePrice = previewRub > 0 ? previewRub : undefined;

          const handleQtyChange = (next: number) => {
            handleChange(size, next);
          };

          const handleSkuActivateToggle = () => {
            handleActivateToggle(size);
          };

          return (
            <li
              key={size}
              className="flex flex-col gap-3 rounded-lg border border-gray-200 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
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
                <Stepper
                  min={Math.max(MIN_OPTION_LINE_QTY, minQty)}
                  value={qty}
                  onChange={handleQtyChange}
                />
                {showActivate ? (
                  <ActivateTodayCheckbox
                    checked={draft.activateSkuPackToday[size]}
                    priceRub={activatePrice}
                    onToggle={handleSkuActivateToggle}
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
