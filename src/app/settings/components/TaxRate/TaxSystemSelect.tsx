'use client';

import React, { useCallback } from 'react';
import Select from '@/shared/ui/atoms/select/Select';

const TAX_SYSTEM_OPTIONS = [
  { value: 'УСН', label: 'УСН' },
  { value: 'ОСН', label: 'ОСН' },
  { value: 'Дох-Расх', label: 'Дох-Расх' },
];

type TaxOption = { value: string; label: string };

interface TaxSystemSelectProps {
  value: string;
  onChange: (value: string) => void;
}

export function TaxSystemSelect({ value, onChange }: TaxSystemSelectProps) {
  const handleChange = useCallback(
    (opt: TaxOption | null) => {
      if (opt) onChange(opt.value);
    },
    [onChange],
  );

  return (
    <div className="flex justify-center min-w-32">
      <Select
        options={TAX_SYSTEM_OPTIONS}
        value={TAX_SYSTEM_OPTIONS.find((o) => o.value === value) ?? null}
        onChange={handleChange}
        isMulti={false}
        isSearchable={false}
        menuPlacement="auto"
      />
    </div>
  );
}
