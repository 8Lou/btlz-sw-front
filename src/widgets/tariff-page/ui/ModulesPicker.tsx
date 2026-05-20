'use client';

import type { Dispatch } from 'react';
import { MODULE_PRICES } from '@/app/api-mock/billing/_config/prices';
import type { BillingCabinet } from '@/entities/cabinet';
import type { CabinetConfig, ModuleKey } from '@/entities/tariff';
import { ActivateTodayCheckbox } from '@/features/tariff-config';
import { formatCurrencyRub } from '@/utils/format';
import {
  activateTodayModulePrice,
  isConfigurePurchaseFlow,
  isModuleInSubscription,
} from '../lib/editModeSubscription';
import type { TariffEditIntent } from '../lib/editModeSubscription';
import type { TariffPageAction } from '../model/types';
import { ModuleSwitch } from './ModuleSwitch';

interface Props {
  draft: CabinetConfig;
  cabinet: BillingCabinet;
  editIntent: TariffEditIntent;
  dispatch: Dispatch<TariffPageAction>;
}

const MODULE_ROWS: { key: ModuleKey; title: string }[] = [
  { key: 'gem', title: 'Gem' },
  { key: 'fin', title: 'Fin' },
];

const IN_SUBSCRIPTION_BADGE_CLASS =
  'rounded-full bg-gray-100 px-2 py-0.5 text-2xs font-medium text-gray-600';

export const ModulesPicker = ({ draft, cabinet, editIntent, dispatch }: Props) => {
  const isTrial = draft.tariff === 'trial';
  const showPurchaseFlow = isConfigurePurchaseFlow(draft, cabinet, editIntent);
  const sectionTitle = editIntent === 'dokupka' ? 'Подключить модули' : 'Дополнительные модули';

  const handleToggleGem = () => {
    dispatch({ type: 'TOGGLE_MODULE', module: 'gem' });
  };

  const handleToggleFin = () => {
    dispatch({ type: 'TOGGLE_MODULE', module: 'fin' });
  };

  const handleToggleActivateGem = () => {
    dispatch({ type: 'TOGGLE_ACTIVATE_MODULE_TODAY', module: 'gem' });
  };

  const handleToggleActivateFin = () => {
    dispatch({ type: 'TOGGLE_ACTIVATE_MODULE_TODAY', module: 'fin' });
  };

  return (
    <div className="space-y-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <p className="text-sm font-semibold text-gray-900">{sectionTitle}</p>
      <ul className="divide-y divide-gray-100">
        {MODULE_ROWS.map(({ key, title }) => {
          const on = draft.modules[key];
          const inSub = isModuleInSubscription(cabinet, key);
          const showActivate =
            showPurchaseFlow &&
            !inSub &&
            on &&
            !isTrial &&
            cabinet.activeSubscription?.status === 'active';
          const activatePrice = showActivate ? activateTodayModulePrice(cabinet, key) : undefined;

          const handleRowToggle = key === 'gem' ? handleToggleGem : handleToggleFin;
          const handleActivateToggle =
            key === 'gem' ? handleToggleActivateGem : handleToggleActivateFin;

          return (
            <li key={key} className="py-3 first:pt-0 last:pb-0">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-medium text-gray-900">{title}</p>
                    {inSub ? (
                      <span className={IN_SUBSCRIPTION_BADGE_CLASS}>Сейчас в подписке</span>
                    ) : null}
                  </div>
                  <p className="text-sm tabular-nums text-gray-600">
                    {formatCurrencyRub(MODULE_PRICES[key])} / мес
                  </p>
                </div>
                <ModuleSwitch isOn={on} isDisabled={isTrial} onToggle={handleRowToggle} />
              </div>
              {showActivate ? (
                <ActivateTodayCheckbox
                  checked={draft.activateModuleToday[key]}
                  priceRub={activatePrice}
                  onToggle={handleActivateToggle}
                />
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
};
