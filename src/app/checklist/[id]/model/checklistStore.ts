import { create } from 'zustand';
import type { ChecklistDay } from './checklist.types';

interface ChecklistState {
  allRows: ChecklistDay[];
  setAllRows: (rows: ChecklistDay[]) => void;
}

export const useChecklistStore = create<ChecklistState>((set) => ({
  allRows: [],
  setAllRows: (rows) => set({ allRows: rows }),
}));
