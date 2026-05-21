'use client';

import type { Dispatch } from 'react';
import { MODULE_PRICES } from '@/app/api-mock/billing/_config/prices';
import type { BillingCabinet } from '@/entities/cabinet';
import { MODULE_KEYS, MODULE_NAMES, type CabinetConfig } from '@/entities/tariff';
import { formatCurrencyRub } from '@/utils/format';
import {
  activateTodayModulePrice,
  isConfigurePurchaseFlow,
  isModuleInSubscription,
} from '../lib/editModeSubscription';
import type { TariffEditIntent } from '../lib/editModeSubscription';
import type { TariffPageAction } from '../model/types';
import { ModulesPickerComingSoonRow } from './ModulesPickerComingSoonRow';
import { ModulesPickerModuleRow } from './ModulesPickerModuleRow';
import { SectionLabel } from './SectionLabel';

const COMING_SOON_MODULES = ['Поставки', 'План сезона'] as const;

interface Props {
  draft: CabinetConfig;
  cabinet: BillingCabinet;
  editIntent: TariffEditIntent;
  dispatch: Dispatch<TariffPageAction>;
}

export const ModulesPicker = ({ draft, cabinet, editIntent, dispatch }: Props) => {
  const isTrial = draft.tariff === 'trial';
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

  const toggleHandlers = {
    gem: handleToggleGem,
    fin: handleToggleFin,
  } as const;

  const activateToggleHandlers = {
    gem: handleToggleActivateGem,
    fin: handleToggleActivateFin,
  } as const;

  return (
    <div>
      <SectionLabel>{sectionTitle}</SectionLabel>
      <ul className="flex flex-col gap-2">
        {MODULE_KEYS.map((key) => {
          const on = draft.modules[key];
          const inSub = isModuleInSubscription(cabinet, key);
          const showActivate =
            isConfigurePurchaseFlow(draft, cabinet, editIntent) &&
            !inSub &&
            on &&
            !isTrial &&
            cabinet.activeSubscription?.status === 'active';
          const activatePrice = showActivate ? activateTodayModulePrice(cabinet, key) : undefined;

          return (
            <ModulesPickerModuleRow
              key={key}
              title={MODULE_NAMES[key]}
              priceLabel={`${formatCurrencyRub(MODULE_PRICES[key])} / мес`}
              inSub={inSub}
              isOn={on}
              isDisabled={isTrial}
              showActivate={showActivate}
              activateChecked={draft.activateModuleToday[key]}
              activatePrice={activatePrice}
              onToggle={toggleHandlers[key]}
              onActivateToggle={activateToggleHandlers[key]}
            />
          );
        })}
        {COMING_SOON_MODULES.map((title) => (
          <ModulesPickerComingSoonRow key={title} title={title} />
        ))}
      </ul>
    </div>
  );
};
