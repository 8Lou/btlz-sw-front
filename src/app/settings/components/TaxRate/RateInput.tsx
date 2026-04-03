'use client';

import React, { useCallback } from 'react';
import { NumericFormat } from 'react-number-format';

interface RateInputProps {
  value: number | null;
  onChange: (value: number | null) => void;
}

export function RateInput({ value, onChange }: RateInputProps) {
  const handleValueChange = useCallback(
    (values: { floatValue: number | undefined }) => {
      onChange(values.floatValue ?? null);
    },
    [onChange],
  );

  return (
    <div className="flex justify-center">
      <NumericFormat
        className="w-24 h-8 border border-gray-200 rounded-md px-2 py-1 text-sm text-center outline-none bg-white focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
        value={value ?? ''}
        onValueChange={handleValueChange}
        decimalScale={2}
        fixedDecimalScale
        allowNegative={false}
        isAllowed={({ floatValue }) => floatValue === undefined || floatValue <= 100}
        placeholder="0.00"
        inputMode="decimal"
      />
    </div>
  );
}
