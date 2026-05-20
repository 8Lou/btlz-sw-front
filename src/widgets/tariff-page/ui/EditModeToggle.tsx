'use client';

import type { Dispatch } from 'react';
import clsx from 'clsx';
import type { BillingCabinet } from '@/entities/cabinet';
import type { TariffPageAction } from '../model/types';

interface Props {
  mode: 'view' | 'edit';
  activeCabinet: BillingCabinet;
  dispatch: Dispatch<TariffPageAction>;
}

const actionsFooterClass = 'mt-4 flex flex-wrap justify-end gap-2';

const actionButtonBaseClass = 'rounded-lg px-4 py-2 text-sm font-medium transition-colors';

export const EditModeToggle = ({ mode, activeCabinet, dispatch }: Props) => {
  const isView = mode === 'view';
  const hasActiveSub =
    activeCabinet.activeSubscription !== null &&
    activeCabinet.activeSubscription.status === 'active' &&
    activeCabinet.activeSubscription.tariff !== 'trial';

  const handleConfigureClick = () => {
    dispatch({ type: 'ENTER_EDIT_MODE', cabinet: activeCabinet });
  };

  const handleDokupkaClick = () => {
    dispatch({ type: 'ENTER_DOKUPKA_MODE', cabinet: activeCabinet });
  };

  const handleCancelClick = () => {
    dispatch({ type: 'EXIT_EDIT_MODE' });
  };

  if (isView) {
    return (
      <div className={actionsFooterClass}>
        {hasActiveSub ? (
          <button
            type="button"
            onClick={handleDokupkaClick}
            className={clsx(
              actionButtonBaseClass,
              'border border-gray-300 bg-white text-gray-800 hover:bg-gray-50',
            )}
          >
            Докупить опции
          </button>
        ) : null}
        <button
          type="button"
          onClick={handleConfigureClick}
          className={clsx(actionButtonBaseClass, 'bg-primary-500 text-white hover:bg-primary-600')}
        >
          Изменить тариф
        </button>
      </div>
    );
  }

  return (
    <div className={actionsFooterClass}>
      <button
        type="button"
        onClick={handleCancelClick}
        className={clsx(
          actionButtonBaseClass,
          'border border-gray-300 bg-white text-gray-800 hover:bg-gray-50',
        )}
      >
        Отмена
      </button>
    </div>
  );
};
