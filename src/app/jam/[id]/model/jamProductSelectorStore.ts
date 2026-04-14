import { create } from 'zustand';
import { getWbJamFilters } from '@/api/wb-jam.api';
import { type WbJamFiltersBodyDto, type WbJamFiltersResponseDto } from '@/api/model/wb-jam.types';
import { readFromLocalStorage, removeFromLocalStorage, saveToLocalStorage } from '@/utils/webUtils';

const EMPTY_FILTERS: WbJamFiltersBodyDto = {
  category: [],
  tag: [],
  nmId: [],
};

const JAM_SELECTED_PRODUCT_STORAGE_KEY_PREFIX = 'wb:jam:selectedNmId';

function getSelectedNmIdStorageKey(workspaceId: number): string {
  return `${JAM_SELECTED_PRODUCT_STORAGE_KEY_PREFIX}:${workspaceId}`;
}

function readPersistedSelectedNmId(workspaceId: number): string | null {
  const raw = readFromLocalStorage(getSelectedNmIdStorageKey(workspaceId));
  return typeof raw === 'string' && raw ? raw : null;
}

function persistSelectedNmId(workspaceId: number, nmId: string | null): void {
  try {
    if (nmId) {
      saveToLocalStorage(getSelectedNmIdStorageKey(workspaceId), nmId);
      return;
    }

    removeFromLocalStorage(getSelectedNmIdStorageKey(workspaceId));
  } catch (e) {
    console.warn('Failed to persist JAM selected product:', e);
  }
}

function resolveSelectedNmId(
  response: WbJamFiltersResponseDto,
  candidates: Array<string | null | undefined>,
): string | null {
  const availableNmIds =
    response.filters.find((filter) => filter.type === 'nmId')?.values.map((value) => value.value) ??
    [];

  for (const candidate of candidates) {
    if (candidate && availableNmIds.includes(candidate)) {
      return candidate;
    }
  }

  return availableNmIds[0] ?? null;
}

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
  selectedNmId: string | null;
  setWorkspaceId: (workspaceId: number | null) => void;
  setFilterOpen: (next: boolean) => void;
  setSelectedNmId: (next: string | null) => void;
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
  selectedNmId: null,

  setWorkspaceId: (workspaceId) =>
    set((state) => {
      if (state.workspaceId === workspaceId) return state;
      return {
        workspaceId,
        filtersResponse: null,
        appliedFiltersResponse: null,
        filterOpen: false,
        lastRequestedFilters: EMPTY_FILTERS,
        selectedNmId: null,
      };
    }),

  setFilterOpen: (next) => set({ filterOpen: next }),
  setSelectedNmId: (next) =>
    set((state) => {
      if (state.workspaceId !== null) {
        persistSelectedNmId(state.workspaceId, next);
      }
      if (state.selectedNmId === next) {
        return state;
      }
      return { selectedNmId: next };
    }),

  loadInitialFilters: async (workspaceId) => {
    const response = await getWbJamFilters(workspaceId, { filters: EMPTY_FILTERS });
    const state = get();
    if (state.workspaceId !== workspaceId) return;
    const initialNmId = resolveSelectedNmId(response, [
      readPersistedSelectedNmId(workspaceId),
      state.selectedNmId,
    ]);
    persistSelectedNmId(workspaceId, initialNmId);
    set({
      filtersResponse: response,
      appliedFiltersResponse: null,
      lastRequestedFilters: EMPTY_FILTERS,
      selectedNmId: initialNmId,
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
      selectedNmId: null,
    }),
}));
