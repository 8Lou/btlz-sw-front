import { ColumnSort, SortingState } from '@tanstack/react-table';
import { useCallback, useState } from 'react';

function useSingleSorting(defaultValue: ColumnSort) {
  const [sorting, setSorting] = useState<SortingState>([defaultValue]);

  const handleSortingChange = useCallback(
    (updaterOrValue: SortingState | ((old: SortingState) => SortingState)) => {
      setSorting((old) => {
        const newSorting =
          typeof updaterOrValue === 'function' ? updaterOrValue(old) : updaterOrValue;

        if (newSorting.length === 0) {
          return [defaultValue];
        }

        return [newSorting[0]];
      });
    },
    [defaultValue],
  );

  return [sorting, handleSortingChange] as const;
}

export default useSingleSorting;
