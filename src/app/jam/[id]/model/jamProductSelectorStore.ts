import { create } from 'zustand';
import { getWbJamFilters } from '@/api/wb-jam.api';
import { type WbJamFiltersBodyDto, type WbJamFiltersResponseDto } from '@/api/model/wb-jam.types';

const EMPTY_FILTERS: WbJamFiltersBodyDto = {
  category: [],
  tag: [],
  nmId: [],
};

function sameFilters(a: WbJamFiltersBodyDto, b: WbJamFiltersBodyDto): boolean {
  const sameArr = (x: string[], y: string[]) =>
    x.length === y.length && x.every((value, index) => value === y[index]);
  return sameArr(a.category, b.category) && sameArr(a.tag, b.tag) && sameArr(a.nmId, b.nmId);
}

interface JamProductSelectorStore {
  workspaceId: number | null;
  filtersResponse: WbJamFiltersResponseDto | null;
  appliedFiltersResponse: WbJamFiltersResponseDto | null;
  filterOpen: boolean;
  lastRequestedFilters: WbJamFiltersBodyDto;
  setWorkspaceId: (workspaceId: number | null) => void;
  setFilterOpen: (next: boolean) => void;
  loadInitialFilters: (workspaceId: number) => Promise<void>;
  applyResolvedFilters: (
    workspaceId: number,
    resolved: Record<string, string[]> | null,
  ) => Promise<void>;
  resetState: () => void;
}

export const useJamProductSelectorStore = create<JamProductSelectorStore>((set, get) => ({
  workspaceId: null,
  filtersResponse: null,
  appliedFiltersResponse: null,
  filterOpen: false,
  lastRequestedFilters: EMPTY_FILTERS,

  setWorkspaceId: (workspaceId) =>
    set((state) => {
      if (state.workspaceId === workspaceId) return state;
      return {
        workspaceId,
        filtersResponse: null,
        appliedFiltersResponse: null,
        filterOpen: false,
        lastRequestedFilters: EMPTY_FILTERS,
      };
    }),

  setFilterOpen: (next) => set({ filterOpen: next }),

  loadInitialFilters: async (workspaceId) => {
    const response = await getWbJamFilters(workspaceId, { filters: EMPTY_FILTERS });
    if (get().workspaceId !== workspaceId) return;
    set({
      filtersResponse: response,
      appliedFiltersResponse: null,
      lastRequestedFilters: EMPTY_FILTERS,
    });
  },

  applyResolvedFilters: async (workspaceId, resolved) => {
    const nextFilters: WbJamFiltersBodyDto = resolved
      ? {
          category: resolved.category ?? [],
          tag: resolved.tag ?? [],
          nmId: resolved.nmId ?? [],
        }
      : EMPTY_FILTERS;

    if (sameFilters(get().lastRequestedFilters, nextFilters)) {
      return;
    }

    set({ lastRequestedFilters: nextFilters });
    const response = await getWbJamFilters(workspaceId, { filters: nextFilters });
    if (get().workspaceId !== workspaceId) return;
    set({ appliedFiltersResponse: response });
  },

  resetState: () =>
    set({
      filtersResponse: null,
      appliedFiltersResponse: null,
      filterOpen: false,
      lastRequestedFilters: EMPTY_FILTERS,
    }),
}));
