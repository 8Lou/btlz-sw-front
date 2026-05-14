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

const actionsFooterClass = 'mt-4 flex justify-end';

const actionButtonBaseClass = 'rounded-lg px-4 py-2 text-sm font-medium transition-colors';

export const EditModeToggle = ({ mode, activeCabinet, dispatch }: Props) => {
  const isView = mode === 'view';

  const handleClick = () => {
    if (isView) {
      dispatch({ type: 'ENTER_EDIT_MODE', cabinet: activeCabinet });
    } else {
      dispatch({ type: 'EXIT_EDIT_MODE' });
    }
  };

  return (
    <div className={actionsFooterClass}>
      <button
        type="button"
        onClick={handleClick}
        className={clsx(actionButtonBaseClass, {
          'bg-primary-500 text-white hover:bg-primary-600': isView,
          'border border-gray-300 bg-white text-gray-800 hover:bg-gray-50': !isView,
        })}
      >
        {isView ? 'Изменить тариф' : 'Отмена'}
      </button>
    </div>
  );
};
