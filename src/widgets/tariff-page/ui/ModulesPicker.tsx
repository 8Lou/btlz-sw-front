'use client';

import type { Dispatch } from 'react';
import { MODULE_PRICES } from '@/app/api-mock/billing/_config/prices';
import type { BillingCabinet } from '@/entities/cabinet';
import { MODULE_NAMES, type CabinetConfig, type ModuleKey } from '@/entities/tariff';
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
import { SectionLabel } from './SectionLabel';

interface Props {
  draft: CabinetConfig;
  cabinet: BillingCabinet;
  editIntent: TariffEditIntent;
  dispatch: Dispatch<TariffPageAction>;
}

const MODULE_KEYS: ModuleKey[] = ['gem', 'fin'];

const COMING_SOON_MODULES = ['Поставки', 'План сезона'] as const;

const IN_SUBSCRIPTION_BADGE_CLASS =
  'rounded-full bg-gray-100 px-2 py-0.5 text-2xs font-medium text-gray-600';

interface ModuleRowProps {
  title: string;
  priceLabel?: string;
  inSub: boolean;
  isOn: boolean;
  isDisabled: boolean;
  showActivate: boolean;
  activateChecked: boolean;
  activatePrice?: number;
  onToggle: () => void;
  onActivateToggle: () => void;
}

const ModuleRow = ({
  title,
  priceLabel,
  inSub,
  isOn,
  isDisabled,
  showActivate,
  activateChecked,
  activatePrice,
  onToggle,
  onActivateToggle,
}: ModuleRowProps) => (
  <li className="flex flex-col gap-2 rounded-lg border border-gray-200 bg-white px-4 py-3">
    <div className="flex items-center justify-between gap-4">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-medium text-gray-900">{title}</p>
          {inSub ? <span className={IN_SUBSCRIPTION_BADGE_CLASS}>Сейчас в подписке</span> : null}
        </div>
        {priceLabel ? <p className="text-sm tabular-nums text-gray-600">{priceLabel}</p> : null}
      </div>
      <ModuleSwitch isOn={isOn} isDisabled={isDisabled} onToggle={onToggle} />
    </div>
    {showActivate ? (
      <ActivateTodayCheckbox
        checked={activateChecked}
        priceRub={activatePrice}
        onToggle={onActivateToggle}
      />
    ) : null}
  </li>
);

const ComingSoonModuleRow = ({ title }: { title: string }) => (
  <li className="flex items-center justify-between gap-4 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 opacity-60">
    <p className="text-sm font-medium text-gray-700">{title}</p>
    <span className="text-2xs font-medium text-gray-500">Скоро</span>
  </li>
);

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

  const toggleHandlers: Record<ModuleKey, () => void> = {
    gem: handleToggleGem,
    fin: handleToggleFin,
  };

  const activateToggleHandlers: Record<ModuleKey, () => void> = {
    gem: handleToggleActivateGem,
    fin: handleToggleActivateFin,
  };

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
            <ModuleRow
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
          <ComingSoonModuleRow key={title} title={title} />
        ))}
      </ul>
    </div>
  );
};
