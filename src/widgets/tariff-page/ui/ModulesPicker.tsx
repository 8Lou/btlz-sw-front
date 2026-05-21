'use client';

import type { Dispatch } from 'react';
import { useMemo } from 'react';
import { MODULE_PRICES } from '@/app/api-mock/billing/_config/prices';
import type { BillingCabinet } from '@/entities/cabinet';
import type { CabinetConfig, ModuleKey } from '@/entities/tariff';
import { previewActivateTodayModuleRub, usePricingConfig } from '@/entities/tariff';
import { ActivateTodayCheckbox } from '@/features/tariff-config';
import { formatCurrencyRub } from '@/utils/format';
import { IN_SUBSCRIPTION_BADGE_CLASS } from '../lib/labels';
import {
  isConfigurePurchaseFlow,
  isModuleInSubscription,
  subscriptionDaysRemaining,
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

export const ModulesPicker = ({ draft, cabinet, editIntent, dispatch }: Props) => {
  const { data: pricing } = usePricingConfig();
  const isTrial = draft.tariff === 'trial';
  const showPurchaseFlow = isConfigurePurchaseFlow(draft, cabinet, editIntent);
  const sectionTitle = editIntent === 'dokupka' ? 'Подключить модули' : 'Дополнительные модули';
  const activateTodayDays = subscriptionDaysRemaining(cabinet);

  const moduleToggleHandlers = useMemo(
    (): Record<ModuleKey, () => void> => ({
      gem: () => {
        dispatch({ type: 'TOGGLE_MODULE', module: 'gem' });
      },
      fin: () => {
        dispatch({ type: 'TOGGLE_MODULE', module: 'fin' });
      },
    }),
    [dispatch],
  );

  const activateModuleHandlers = useMemo(
    (): Record<ModuleKey, () => void> => ({
      gem: () => {
        dispatch({ type: 'TOGGLE_ACTIVATE_MODULE_TODAY', module: 'gem' });
      },
      fin: () => {
        dispatch({ type: 'TOGGLE_ACTIVATE_MODULE_TODAY', module: 'fin' });
      },
    }),
    [dispatch],
  );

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
          const previewRub =
            showActivate && pricing && activateTodayDays !== null && activateTodayDays > 0
              ? previewActivateTodayModuleRub(pricing, activateTodayDays, key)
              : 0;
          const activatePrice = previewRub > 0 ? previewRub : undefined;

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
                <ModuleSwitch
                  isOn={on}
                  isDisabled={isTrial}
                  onToggle={moduleToggleHandlers[key]}
                />
              </div>
              {showActivate ? (
                <ActivateTodayCheckbox
                  checked={draft.activateModuleToday[key]}
                  priceRub={activatePrice}
                  onToggle={activateModuleHandlers[key]}
                />
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
};
