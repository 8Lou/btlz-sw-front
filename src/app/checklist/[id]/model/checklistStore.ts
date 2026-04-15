import { create } from 'zustand';
import type { ChecklistDay } from './checklist.types';
import type { WbWarning } from '@/api/model';

interface ChecklistState {
  allRows: ChecklistDay[];
  setAllRows: (rows: ChecklistDay[]) => void;
  warnings: WbWarning[];
  setWarnings: (warnings: WbWarning[]) => void;
  nmId?: number;
  setNmId: (nmId?: number) => void;
  activeNoteDate: string | null;
  setActiveNoteDate: (date: string | null) => void;
}

export const useChecklistStore = create<ChecklistState>((set) => ({
  allRows: [],
  setAllRows: (rows) => set({ allRows: rows }),
  warnings: [],
  setWarnings: (warnings) => set({ warnings }),
  setNmId: (nmId) => set({ nmId }),
  activeNoteDate: null,
  setActiveNoteDate: (date) => set({ activeNoteDate: date }),
}));
