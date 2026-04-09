'use client';

import React, { useCallback } from 'react';
import clsx from 'clsx';
import { months } from '@/shared/consts/months';
import { useTaxRateStore } from './store/useTaxRateStore';
import { RateInput } from './RateInput';
import { PercentSign } from './PercentSign';

interface Props {
  month: number;
  showLabels?: boolean;
}

export const MonthRow = ({ month, showLabels = false }: Props) => {
  const draftMonths = useTaxRateStore((s) => s.draftMonths);
  const updateMonth = useTaxRateStore((s) => s.updateMonth);
  const data = draftMonths[month];

  const handleRateChange = useCallback(
    (value: number | null) => updateMonth(month, 'rate', value),
    [month, updateMonth],
  );

  const handleVatRateChange = useCallback(
    (value: number | null) => updateMonth(month, 'vatRate', value),
    [month, updateMonth],
  );

  return (
    <div className="flex items-center gap-2 w-full">
      <span
        className={clsx(
          'flex-1 min-w-0 text-sm font-medium text-gray-800',
          showLabels && 'translate-y-3',
        )}
      >
        {months[month - 1].label}
      </span>

      <div className="flex flex-col items-center gap-1.5 w-20">
        {showLabels && (
          <span className={clsx('text-sm font-medium text-center w-full text-gray-700')}>
            Ставка
          </span>
        )}
        <RateInput value={data.rate} onChange={handleRateChange} />
      </div>

      <PercentSign className={clsx(showLabels && 'translate-y-3')} />

      <div className="flex flex-col items-center gap-1.5 w-20">
        {showLabels && (
          <span className={clsx('text-sm font-medium text-center w-full text-gray-700')}>НДС</span>
        )}
        <RateInput value={data.vatRate} onChange={handleVatRateChange} />
      </div>

      <PercentSign className={clsx(showLabels && 'translate-y-3')} />
    </div>
  );
};
