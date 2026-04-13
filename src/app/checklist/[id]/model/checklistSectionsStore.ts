'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type React from 'react';

const STORAGE_KEY = 'checklist-sections-expanded';

interface ChecklistSectionsState {
  expandedSections: Record<string, boolean>;
  setExpandedSections: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
}

export const useChecklistSectionsStore = create<ChecklistSectionsState>()(
  persist(
    (set) => ({
      expandedSections: {},
      setExpandedSections: (update) =>
        set((state) => ({
          expandedSections: typeof update === 'function' ? update(state.expandedSections) : update,
        })),
    }),
    {
      name: STORAGE_KEY,
      partialize: (state) => ({ expandedSections: state.expandedSections }),
    },
  ),
);

export function clearChecklistSections() {
  useChecklistSectionsStore.setState({ expandedSections: {} });
  useChecklistSectionsStore.persist.clearStorage();
}
