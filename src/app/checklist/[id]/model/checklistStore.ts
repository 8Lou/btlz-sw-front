import { create } from 'zustand';
import type { ChecklistDay } from './checklist.types';
import type { WbWarning } from '@/api/model';

export type SearchPositionsGroupVariant = string;

interface ChecklistState {
  allRows: ChecklistDay[];
  setAllRows: (rows: ChecklistDay[]) => void;
  warnings: WbWarning[];
  setWarnings: (warnings: WbWarning[]) => void;
  nmId?: number;
  setNmId: (nmId?: number) => void;
  /** Вариант селекта для каждого из трёх триплетов «Позиции в поиске» */
  searchPositionsGroupVariant: [
    SearchPositionsGroupVariant,
    SearchPositionsGroupVariant,
    SearchPositionsGroupVariant,
  ];
  setSearchPositionsGroupVariant: (
    groupIndex: number,
    variant: SearchPositionsGroupVariant,
  ) => void;
  setSearchPositionsGroupVariantsAll: (
    next: [SearchPositionsGroupVariant, SearchPositionsGroupVariant, SearchPositionsGroupVariant],
  ) => void;
}

export const useChecklistStore = create<ChecklistState>((set) => ({
  allRows: [],
  setAllRows: (rows) => set({ allRows: rows }),
  warnings: [],
  setWarnings: (warnings) => set({ warnings }),
  setNmId: (nmId) => set({ nmId }),
  searchPositionsGroupVariant: ['', '', ''],
  setSearchPositionsGroupVariant: (groupIndex, variant) =>
    set((s) => {
      const next: [
        SearchPositionsGroupVariant,
        SearchPositionsGroupVariant,
        SearchPositionsGroupVariant,
      ] = [...s.searchPositionsGroupVariant];

      if (groupIndex >= 0 && groupIndex < 3) next[groupIndex] = variant;

      return { searchPositionsGroupVariant: next };
    }),
  setSearchPositionsGroupVariantsAll: (next) => set({ searchPositionsGroupVariant: next }),
}));
