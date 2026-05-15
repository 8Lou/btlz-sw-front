import { create } from 'zustand';
import { getDefaultFlags, isValidFlagKey } from './registry';

interface FeatureFlagState {
  flags: Record<string, boolean>;
  isLoaded: boolean;
  load: () => Promise<void>;
  update: (key: string, value: boolean) => Promise<void>;
}

export const useFeatureFlagStore = create<FeatureFlagState>((set, get) => ({
  flags: getDefaultFlags(),
  isLoaded: false,

  load: async () => {
    try {
      const res = await fetch('/internal/feature-flags', { cache: 'no-store' });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data: Record<string, boolean> = await res.json();
      const defaults = getDefaultFlags();

      set({ flags: { ...defaults, ...data }, isLoaded: true });
    } catch {
      if (!get().isLoaded) {
        set({ flags: getDefaultFlags(), isLoaded: true });
      }
    }
  },

  update: async (key: string, value: boolean) => {
    if (!isValidFlagKey(key)) return;

    const prev = get().flags;

    set({ flags: { ...prev, [key]: value } });

    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

      const res = await fetch('/internal/feature-flags', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ [key]: value }),
      });

      if (!res.ok) {
        set({ flags: prev });
      }
    } catch {
      set({ flags: prev });
    }
  },
}));
