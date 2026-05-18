'use client';

import type { Dispatch } from 'react';
import { EXTRA_USER_PRICE } from '@/app/api-mock/billing/_config/prices';
import type { CabinetConfig } from '@/entities/tariff';
import { formatCurrencyRub } from '@/utils/format';
import { MIN_OPTION_LINE_QTY } from '../lib/editModeQtyConstants';
import type { TariffPageAction } from '../model/types';
import { Stepper } from './Stepper';

interface Props {
  draft: CabinetConfig;
  dispatch: Dispatch<TariffPageAction>;
}

export const ExtraUsersPicker = ({ draft, dispatch }: Props) => {
  const handleChange = (qty: number) => {
    dispatch({ type: 'SET_EXTRA_USERS', qty });
  };

  return (
    <div className="space-y-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-gray-900">
            Дополнительные пользователи (по {formatCurrencyRub(EXTRA_USER_PRICE)}/мес)
          </p>
        </div>
        <Stepper min={MIN_OPTION_LINE_QTY} value={draft.extraUsers} onChange={handleChange} />
      </div>
    </div>
  );
};
