'use client';

import React, { useCallback } from 'react';
import { LucideChevronRight } from '@/icons';
import { useTaxRateStore } from './store/useTaxRateStore';
import { TaxSystemSelect } from './TaxSystemSelect';
import { RateInput } from './RateInput';
import { MonthRow } from './MonthRow';

interface QuarterRowProps {
  quarter: number;
  label: string;
}

function getQuarterMonthNumbers(quarter: number): [number, number, number] {
  const first = (quarter - 1) * 3 + 1;
  return [first, first + 1, first + 2];
}

export function QuarterRow({ quarter, label }: QuarterRowProps) {
  const expandedQuarters = useTaxRateStore((s) => s.expandedQuarters);
  const toggleQuarter = useTaxRateStore((s) => s.toggleQuarter);
  const updateQuarter = useTaxRateStore((s) => s.updateQuarter);
  const getQuarterValue = useTaxRateStore((s) => s.getQuarterValue);
  const isQuarterMixed = useTaxRateStore((s) => s.isQuarterMixed);

  const isExpanded = expandedQuarters.has(quarter);
  const quarterData = getQuarterValue(quarter);
  const mixed = isQuarterMixed(quarter);
  const [m1, m2, m3] = getQuarterMonthNumbers(quarter);

  const handleToggle = useCallback(() => {
    toggleQuarter(quarter);
  }, [quarter, toggleQuarter]);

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
    <div className="bg-gray-50 rounded-lg overflow-hidden">
      <div className="grid grid-cols-[10rem_1fr_1fr_1fr] items-center px-4 py-2.5 cursor-pointer select-none gap-3 hover:bg-gray-200">
        <div
          className="text-sm font-semibold text-gray-900 flex items-center gap-2"
          onClick={handleToggle}
        >
          <LucideChevronRight
            className={`w-4 h-4 transition-transform text-gray-500 ${isExpanded ? 'rotate-90' : ''}`}
          />
          {label}
          {mixed && (
            <span
              className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block ml-1"
              title="Значения месяцев различаются"
            />
          )}
        </div>
        <div onClick={(e) => e.stopPropagation()}>
          <TaxSystemSelect value={quarterData.taxType} onChange={handleTaxSystemChange} />
        </div>
        <div onClick={(e) => e.stopPropagation()}>
          <RateInput value={quarterData.rate} onChange={handleRateChange} />
        </div>
        <div onClick={(e) => e.stopPropagation()}>
          <RateInput value={quarterData.vatRate} onChange={handleVatRateChange} />
        </div>
      </div>

      {isExpanded && (
        <div className="px-4 pb-2 flex flex-col gap-1">
          <MonthRow month={m1} />
          <MonthRow month={m2} />
          <MonthRow month={m3} />
        </div>
      )}
    </div>
  );
}
