'use client';

import type { Dispatch } from 'react';
import { SKU_PACK_PRICES } from '@/app/api-mock/billing/_config/prices';
import type { CabinetConfig, SkuPackSize } from '@/entities/tariff';
import { formatCurrencyRub } from '@/utils/format';
import { MIN_OPTION_LINE_QTY, SKU_PACK_CHOOSER_ORDER } from '../lib/editModeQtyConstants';
import type { TariffPageAction } from '../model/types';
import { Stepper } from './Stepper';

interface Props {
  draft: CabinetConfig;
  dispatch: Dispatch<TariffPageAction>;
}

function skuPackRowLabel(size: SkuPackSize): string {
  return `+${size} SKU`;
}

const ROWS = SKU_PACK_CHOOSER_ORDER.map((size) => ({
  size,
  label: skuPackRowLabel(size),
}));

export const SkuPacksPicker = ({ draft, dispatch }: Props) => {
  const handleQty = (size: SkuPackSize, qty: number) => {
    dispatch({ type: 'SET_SKU_PACK_QTY', size, qty });
  };

  return (
    <div className="space-y-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <p className="text-sm font-semibold text-gray-900">Дополнительные SKU</p>
      <ul className="divide-y divide-gray-100">
        {ROWS.map(({ size, label }) => {
          const qty = draft.skuPacks[size];
          const price = SKU_PACK_PRICES[size];

          const handleChange = (next: number) => {
            handleQty(size, next);
          };

          return (
            <li
              key={size}
              className="flex flex-col gap-3 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="text-sm font-medium text-gray-900">{label}</p>
                <p className="text-sm tabular-nums text-gray-600">{formatCurrencyRub(price)}</p>
              </div>
              <Stepper min={MIN_OPTION_LINE_QTY} value={qty} onChange={handleChange} />
            </li>
          );
        })}
      </ul>
    </div>
  );
};
