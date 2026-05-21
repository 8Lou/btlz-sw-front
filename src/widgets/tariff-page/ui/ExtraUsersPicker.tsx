'use client';

import type { Dispatch } from 'react';
import { EXTRA_USER_PRICE } from '@/app/api-mock/billing/_config/prices';
import type { BillingCabinet } from '@/entities/cabinet';
import type { CabinetConfig } from '@/entities/tariff';
import { previewActivateTodayExtraUsersRub, usePricingConfig } from '@/entities/tariff';
import { ActivateTodayCheckbox } from '@/features/tariff-config';
import { formatCurrencyRub } from '@/utils/format';
import { IN_SUBSCRIPTION_BADGE_CLASS } from '../lib/labels';
import {
  isConfigurePurchaseFlow,
  minExtraUsers,
  subscriptionDaysRemaining,
} from '../lib/editModeSubscription';
import type { TariffEditIntent } from '../lib/editModeSubscription';
import { MIN_OPTION_LINE_QTY } from '../lib/editModeQtyConstants';
import type { TariffPageAction } from '../model/types';
import { Stepper } from './Stepper';

interface Props {
  draft: CabinetConfig;
  cabinet: BillingCabinet;
  editIntent: TariffEditIntent;
  dispatch: Dispatch<TariffPageAction>;
}

export const ExtraUsersPicker = ({ draft, cabinet, editIntent, dispatch }: Props) => {
  const { data: pricing } = usePricingConfig();
  const showPurchaseFlow = isConfigurePurchaseFlow(draft, cabinet, editIntent);
  const sectionTitle =
    editIntent === 'dokupka' ? 'Докупить доп. доступы' : 'Пользовательские доступы';
  const sub = cabinet.activeSubscription;
  const subExtra = sub?.extra_users ?? 0;
  const extraDelta = draft.extraUsers - subExtra;
  const minQty = minExtraUsers(draft, cabinet, editIntent);
  const activateTodayDays = subscriptionDaysRemaining(cabinet);
  const showActivate =
    showPurchaseFlow && sub !== null && sub.status === 'active' && extraDelta > 0;
  const previewRub =
    showActivate && pricing && activateTodayDays !== null && activateTodayDays > 0
      ? previewActivateTodayExtraUsersRub(pricing, activateTodayDays, extraDelta)
      : 0;
  const activatePrice = previewRub > 0 ? previewRub : undefined;

  const handleChange = (qty: number) => {
    dispatch({ type: 'SET_EXTRA_USERS', qty });
  };

  const handleActivateToggle = () => {
    dispatch({ type: 'TOGGLE_ACTIVATE_EXTRA_USERS_TODAY' });
  };

  return (
    <div className="space-y-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-medium text-gray-900">{sectionTitle}</p>
            {subExtra > 0 ? (
              <span className={IN_SUBSCRIPTION_BADGE_CLASS}>В подписке: {subExtra}</span>
            ) : null}
          </div>
          <p className="text-sm text-gray-600">
            {formatCurrencyRub(EXTRA_USER_PRICE)} / мес за доп. пользователя
          </p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <Stepper
            min={Math.max(MIN_OPTION_LINE_QTY, minQty)}
            value={draft.extraUsers}
            onChange={handleChange}
          />
          {showActivate ? (
            <ActivateTodayCheckbox
              checked={draft.activateExtraUsersToday}
              priceRub={activatePrice}
              onToggle={handleActivateToggle}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
};
