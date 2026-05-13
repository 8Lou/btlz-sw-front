'use client';

import React, { useCallback } from 'react';
import { useTaxRateStore } from './store/useTaxRateStore';
import { TaxSystemSelect } from './TaxSystemSelect';
import { RateInput } from './RateInput';
import { MonthRow } from './MonthRow';
import { PercentSign } from './PercentSign';

interface Props {
  quarter: number;
  label: string;
}

function getQuarterMonthNumbers(quarter: number): [number, number, number] {
  const first = (quarter - 1) * 3 + 1;

  return [first, first + 1, first + 2];
}

export const QuarterRow = ({ quarter, label }: Props) => {
  const updateQuarter = useTaxRateStore((s) => s.updateQuarter);
  const getQuarterValue = useTaxRateStore((s) => s.getQuarterValue);
  const isQuarterMixed = useTaxRateStore((s) => s.isQuarterMixed);

  const quarterData = getQuarterValue(quarter);
  const mixed = isQuarterMixed(quarter);
  const [m1, m2, m3] = getQuarterMonthNumbers(quarter);

  const handleTaxSystemChange = useCallback(
    (value: string) => updateQuarter(quarter, 'taxType', value),
    [quarter, updateQuarter],
  );

  const handleRateChange = useCallback(
    (value: number | null) => updateQuarter(quarter, 'rate', value),
    [quarter, updateQuarter],
  );

  const handleVatRateChange = useCallback(
    (value: number | null) => updateQuarter(quarter, 'vatRate', value),
    [quarter, updateQuarter],
  );

  return (
    <div className="flex flex-col gap-3 sm:gap-4 p-4 sm:p-6 rounded-lg bg-primary-500/5 border border-brand-violet-100">
      <div className="flex items-center gap-2 w-full">
        <div className="flex items-center gap-1.5 flex-1 min-w-0">
          <span className="text-sm sm:text-base font-semibold text-primary-500 translate-y-3 truncate">
            {label}
          </span>
          {mixed && (
            <span
              className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block flex-shrink-0"
              title="Значения месяцев различаются"
            />
          )}
        </div>
        <div className="flex flex-col items-center gap-1.5 w-16 sm:w-20">
          <span className="text-xs sm:text-sm font-medium text-center w-full text-gray-700">
            Ставка
          </span>
          <RateInput value={quarterData.rate} onChange={handleRateChange} />
        </div>
        <PercentSign className="translate-y-3" />
        <div className="flex flex-col items-center gap-1.5 w-16 sm:w-20">
          <span className="text-xs sm:text-sm font-medium text-center w-full text-gray-700">
            НДС
          </span>
          <RateInput value={quarterData.vatRate} onChange={handleVatRateChange} />
        </div>
        <PercentSign className="translate-y-3" />
      </div>

      <TaxSystemSelect value={quarterData.taxType} onChange={handleTaxSystemChange} />

      <div className="flex flex-col gap-1.5 sm:gap-1.75">
        <MonthRow month={m1} showLabels />
        <MonthRow month={m2} />
        <MonthRow month={m3} />
      </div>
    </div>
  );
};
