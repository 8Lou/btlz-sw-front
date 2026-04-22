import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

type BuyoutStore = {
  withBuyoutPercent: boolean;
  setWithBuyoutPercent: (v: boolean) => void;
};

export const useBuyoutStore = create<BuyoutStore>()(
  persist(
    (set) => ({
      withBuyoutPercent: false,
      setWithBuyoutPercent: (v) => set({ withBuyoutPercent: v }),
    }),
    {
      name: 'buyout-store',
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
