'use client';

import React, { useCallback } from 'react';
import { NumericFormat, type NumberFormatValues, type SourceInfo } from 'react-number-format';

interface Props {
  value: number | null;
  onChange: (value: number | null) => void;
}

export const RateInput = ({ value, onChange }: Props) => {
  const handleValueChange = useCallback(
    (values: NumberFormatValues, sourceInfo: SourceInfo) => {
      if (sourceInfo.source !== 'event') return;

      onChange(values.floatValue ?? null);
    },
    [onChange],
  );

  return (
    <NumericFormat
      className="w-full h-9 sm:h-10 border border-gray-300 rounded-md px-2 sm:px-3 text-xs sm:text-sm text-center text-gray-800 bg-white outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
      value={value ?? ''}
      onValueChange={handleValueChange}
      decimalScale={2}
      fixedDecimalScale
      allowNegative={false}
      isAllowed={({ floatValue }) => floatValue === undefined || floatValue <= 100}
      placeholder="0.00"
      inputMode="decimal"
    />
  );
};
