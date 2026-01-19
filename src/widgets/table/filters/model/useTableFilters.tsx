import { useState } from 'react';

export function useTableFilters<TFilters extends object>(initialValue: TFilters) {
  const [filters, setFilters] = useState<TFilters>(initialValue);

  const updateFilter = (key: keyof TFilters, value: string | string[]) => {
    setFilters((v) => ({
      ...v,
      [key]: value,
    }));
  };

  const resetFilters = () => {
    setFilters(initialValue);
  };

  return [filters, setFilters, updateFilter, resetFilters] as const;
}
