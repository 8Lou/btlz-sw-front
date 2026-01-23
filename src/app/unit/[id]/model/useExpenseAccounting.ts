import { create } from 'zustand';

type ExpenseAccountingState = {
  activeNmId: number | null;
  toggle: (nmId: number) => void;
  close: () => void;
};

const useExpenseAccountingStore = create<ExpenseAccountingState>()((set, get) => ({
  activeNmId: null,

  toggle: (nmId: number) => {
    set({ activeNmId: get().activeNmId === nmId ? null : nmId });
  },

  close: () => {
    set({ activeNmId: null });
  },
}));

export default useExpenseAccountingStore;
