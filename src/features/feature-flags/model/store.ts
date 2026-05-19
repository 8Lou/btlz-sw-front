import { create } from 'zustand';
import defaultFlagsJson from '../../../../data/feature-flags.default.json';
import { getDefaultFlags, isValidFlagKey } from './registry';

interface FeatureFlagState {
  flags: Record<string, boolean>;
  isLoaded: boolean;
  load: () => Promise<void>;
  update: (key: string, value: boolean) => Promise<boolean>;
}

const getInitialFlags = (): Record<string, boolean> => ({
  ...getDefaultFlags(),
  ...(defaultFlagsJson as Record<string, boolean>),
});

const areFlagsEqual = (a: Record<string, boolean>, b: Record<string, boolean>): boolean => {
  const keysA = Object.keys(a);

  if (keysA.length !== Object.keys(b).length) return false;

  for (const key of keysA) {
    if (a[key] !== b[key]) return false;
  }

  return true;
};

export const useFeatureFlagStore = create<FeatureFlagState>((set, get) => ({
  flags: getInitialFlags(),
  isLoaded: false,

  load: async () => {
    try {
      const res = await fetch('/internal/feature-flags', { cache: 'no-store' });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data: Record<string, boolean> = await res.json();
      const next = { ...getDefaultFlags(), ...data };
      const { flags: current, isLoaded } = get();

      if (isLoaded && areFlagsEqual(current, next)) return;

      set({ flags: next, isLoaded: true });
    } catch {
      if (!get().isLoaded) {
        set({ isLoaded: true });
      }
    }
  },

  update: async (key: string, value: boolean) => {
    if (!isValidFlagKey(key)) return false;

    const prev = get().flags;
    const defaults = getDefaultFlags();

    set({ flags: { ...prev, [key]: value } });

    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

      if (!token) {
        set({ flags: prev });

        return false;
      }

      const res = await fetch('/internal/feature-flags', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ [key]: value }),
      });

      if (!res.ok) {
        set({ flags: prev });

        return false;
      }

      const data = (await res.json()) as Record<string, boolean>;

      set({ flags: { ...defaults, ...data } });

      return true;
    } catch {
      set({ flags: prev });

      return false;
    }
  },
}));
