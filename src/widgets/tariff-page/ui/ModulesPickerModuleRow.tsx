'use client';

import { ActivateTodayCheckbox } from '@/features/tariff-config';
import { ModuleSwitch } from './ModuleSwitch';

const IN_SUBSCRIPTION_BADGE_CLASS =
  'rounded-full bg-gray-100 px-2 py-0.5 text-2xs font-medium text-gray-600';

export interface ModulesPickerModuleRowProps {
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

export const ModulesPickerModuleRow = ({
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
}: ModulesPickerModuleRowProps) => (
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
