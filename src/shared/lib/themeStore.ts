import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

type ThemeVariant = 'wb' | 'ozon';

interface ThemeState {
  variant: ThemeVariant;
  setVariant: (variant: ThemeVariant) => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      variant: 'ozon',
      setVariant: (variant) => {
        set({ variant });
        document.documentElement.setAttribute('data-theme', variant);
      },
    }),
    {
      name: 'theme-variant',
      onRehydrateStorage: () => (state) => {
        if (state) {
          document.documentElement.setAttribute('data-theme', state.variant);
        }
      },
    },
  ),
);
