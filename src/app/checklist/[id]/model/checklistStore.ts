import { create } from 'zustand';
import type { ChecklistDay } from './checklist.types';
import type { WbWarning } from '@/api/model';

export type SearchPositionsGroupVariant = 0 | 1 | 2;

interface ChecklistState {
  allRows: ChecklistDay[];
  setAllRows: (rows: ChecklistDay[]) => void;
  warnings: WbWarning[];
  setWarnings: (warnings: WbWarning[]) => void;
  nmId?: number;
  setNmId: (nmId?: number) => void;
  activeNoteDate: string | null;
  setActiveNoteDate: (date: string | null) => void;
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
}

export const useChecklistStore = create<ChecklistState>((set) => ({
  allRows: [],
  setAllRows: (rows) => set({ allRows: rows }),
  warnings: [],
  setWarnings: (warnings) => set({ warnings }),
  setNmId: (nmId) => set({ nmId }),
  activeNoteDate: null,
  setActiveNoteDate: (date) => set({ activeNoteDate: date }),
  searchPositionsGroupVariant: [0, 0, 0],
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
}));
