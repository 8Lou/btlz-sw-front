import { useCallback, useState } from 'react';
import type { EntryRowMetrics } from '../types';

export type SortKey = keyof EntryRowMetrics;
export type SortDir = 'asc' | 'desc';

interface SortState {
  column: SortKey | null;
  dir: SortDir;
}

export interface UseEntryPointsSortResult {
  sortColumn: SortKey | null;
  sortDir: SortDir;
  handleSort: (column: SortKey) => void;
}

export const useEntryPointsSort = (): UseEntryPointsSortResult => {
  const [state, setState] = useState<SortState>({ column: null, dir: 'desc' });

  const handleSort = useCallback((column: SortKey) => {
    setState((prev) => {
      if (prev.column !== column) return { column, dir: 'desc' };
      if (prev.dir === 'desc') return { column, dir: 'asc' };
      return { column: null, dir: 'desc' };
    });
  }, []);

  return { sortColumn: state.column, sortDir: state.dir, handleSort };
};
