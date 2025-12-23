import { useState, useCallback } from 'react';
import { SortDirection } from '@/shared/ui/simple-table/SimpleTable';

interface UseTableSortOptions {
  initialSortKey?: string | null;
  initialSortDirection?: SortDirection | null;
}

export function useTableSort(options: UseTableSortOptions = {}) {
  const {
    initialSortKey = null,
    initialSortDirection = null,
  } = options;

  const [sortKey, setSortKey] = useState<string | null>(initialSortKey);
  const [sortDirection, setSortDirection] = useState<SortDirection | null>(initialSortDirection);

  const handleSort = useCallback(
    (key: string) => {
      if (sortKey === key) {
        setSortDirection(
          sortDirection === SortDirection.Asc ? SortDirection.Desc : SortDirection.Asc
        );
      } else {
        setSortKey(key);
        setSortDirection(SortDirection.Asc);
      }
    },
    [sortKey, sortDirection],
  );

  return {
    sortKey,
    sortDirection,
    handleSort,
  };
}

