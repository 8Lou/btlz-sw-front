import { create } from 'zustand';

interface SkuSelectStore {
  isSingleSelect: boolean;
  setIsSingleSelect: (value: boolean) => void;
}

export const useSkuSelectStore = create<SkuSelectStore>((set) => ({
  isSingleSelect: false,
  setIsSingleSelect: (value) => set({ isSingleSelect: value }),
}));
