'use client';

import type { Dispatch } from 'react';
import { MODULE_PRICES } from '@/app/api-mock/billing/_config/prices';
import type { CabinetConfig, ModuleKey } from '@/entities/tariff';
import { formatCurrencyRub } from '@/utils/format';
import type { TariffPageAction } from '../model/types';
import { ModuleSwitch } from './ModuleSwitch';

interface Props {
  draft: CabinetConfig;
  dispatch: Dispatch<TariffPageAction>;
}

const MODULE_ROWS: { key: ModuleKey; title: string }[] = [
  { key: 'gem', title: 'Gem' },
  { key: 'fin', title: 'Fin' },
];

export const ModulesPicker = ({ draft, dispatch }: Props) => {
  const isTrial = draft.tariff === 'trial';

  const handleToggle = (key: ModuleKey) => {
    dispatch({ type: 'TOGGLE_MODULE', module: key });
  };

  return (
    <div className="space-y-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <p className="text-sm font-semibold text-gray-900">Модули</p>
      <ul className="divide-y divide-gray-100">
        {MODULE_ROWS.map(({ key, title }) => {
          const on = draft.modules[key];

          const handleRowToggle = () => {
            handleToggle(key);
          };

          return (
            <li key={key} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
              <div>
                <p className="text-sm font-medium text-gray-900">{title}</p>
                <p className="text-sm tabular-nums text-gray-600">
                  {formatCurrencyRub(MODULE_PRICES[key])} / мес
                </p>
              </div>
              <ModuleSwitch isOn={on} isDisabled={isTrial} onToggle={handleRowToggle} />
            </li>
          );
        })}
      </ul>
    </div>
  );
};
