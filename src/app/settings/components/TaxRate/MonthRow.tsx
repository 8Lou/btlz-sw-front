'use client';

import React, { useCallback } from 'react';
import { months } from '@/shared/consts/months';
import { useTaxRateStore } from './store/useTaxRateStore';
import { TaxSystemSelect } from './TaxSystemSelect';
import { RateInput } from './RateInput';

interface MonthRowProps {
  month: number;
}

export function MonthRow({ month }: MonthRowProps) {
  const draftMonths = useTaxRateStore((s) => s.draftMonths);
  const updateMonth = useTaxRateStore((s) => s.updateMonth);
  const data = draftMonths[month];

  const handleTaxSystemChange = useCallback(
    (value: string) => updateMonth(month, 'taxType', value),
    [month, updateMonth],
  );

  const handleRateChange = useCallback(
    (value: number | null) => updateMonth(month, 'rate', value),
    [month, updateMonth],
  );

  const handleVatRateChange = useCallback(
    (value: number | null) => updateMonth(month, 'vatRate', value),
    [month, updateMonth],
  );

  return (
    <div className="grid grid-cols-[10rem_1fr_1fr_1fr] items-center py-1.5 gap-3">
      <div className="text-sm text-gray-700 pl-6">{months[month - 1].label}</div>
      <TaxSystemSelect value={data.taxType} onChange={handleTaxSystemChange} />
      <RateInput value={data.rate} onChange={handleRateChange} />
      <RateInput value={data.vatRate} onChange={handleVatRateChange} />
    </div>
  );
}
