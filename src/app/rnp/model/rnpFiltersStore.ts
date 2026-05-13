import { create } from 'zustand';
import { getWbRnpOptions } from '@/api/api';
import type { RnpFiltersData } from '@/app/rnp/components';
import { ALL_OPTION, DEFAULT_FILTERS, DEFAULT_SORT_TYPE } from '@/app/rnp/consts/consts';
import { isSameRequestPayload } from '@/app/rnp/utils';
import type { AvailableMonth, CheckboxStates, Filter, Ordering } from '@/app/rnp/types';
import { BuyoutType, CheckType, DrrType } from '@/app/rnp/types';
import type { WbRnpFilter } from '@/api/api';
import { readFromLocalStorage, saveToLocalStorage } from '@/utils/webUtils';

const RNP_FILTERS_STORAGE_KEY_PREFIX = 'wb:rnpFilters';

interface PersistedFiltersState {
  filterFormState: FilterFormState;
  sid: string;
  checkboxStates: CheckboxStates;
  buyoutType?: BuyoutType;
  drrType?: DrrType;
  checkType?: CheckType;
}

function getStorageKey(workspaceId: number): string {
  return `${RNP_FILTERS_STORAGE_KEY_PREFIX}:${workspaceId}`;
}

function isValidBuyoutType(v: unknown): v is BuyoutType {
  return typeof v === 'string' && Object.values(BuyoutType).includes(v as BuyoutType);
}
function isValidDrrType(v: unknown): v is DrrType {
  return typeof v === 'string' && Object.values(DrrType).includes(v as DrrType);
}
function isValidCheckType(v: unknown): v is CheckType {
  return typeof v === 'string' && Object.values(CheckType).includes(v as CheckType);
}

function loadPersistedState(workspaceId: number): PersistedFiltersState | null {
  try {
    const raw = readFromLocalStorage(getStorageKey(workspaceId));

    if (!raw || typeof raw !== 'object') return null;

    const stored = raw as Record<string, unknown>;

    if (
      stored &&
      typeof stored.filterFormState === 'object' &&
      stored.filterFormState !== null &&
      typeof stored.sid === 'string' &&
      typeof stored.checkboxStates === 'object' &&
      stored.checkboxStates !== null
    ) {
      const result: PersistedFiltersState = {
        filterFormState: stored.filterFormState as FilterFormState,
        sid: stored.sid as string,
        checkboxStates: stored.checkboxStates as CheckboxStates,
      };

      if (stored.buyoutType !== undefined && isValidBuyoutType(stored.buyoutType)) {
        result.buyoutType = stored.buyoutType;
      }

      if (stored.drrType !== undefined && isValidDrrType(stored.drrType)) {
        result.drrType = stored.drrType;
      }

      if (stored.checkType !== undefined && isValidCheckType(stored.checkType)) {
        result.checkType = stored.checkType;
      }

      return result;
    }

    return null;
  } catch {
    return null;
  }
}

function savePersistedState(workspaceId: number, state: PersistedFiltersState): void {
  try {
    saveToLocalStorage(getStorageKey(workspaceId), state);
  } catch (e) {
    console.warn('Failed to save RNP filters to localStorage:', e);
  }
}

function buildPersistedState(
  filterFormState: FilterFormState,
  sid: string,
  checkboxStates: CheckboxStates,
  currentFiltersData: RnpFiltersData | null,
): PersistedFiltersState {
  const state: PersistedFiltersState = {
    filterFormState,
    sid,
    checkboxStates,
  };

  if (currentFiltersData?.buyoutType !== undefined)
    state.buyoutType = currentFiltersData.buyoutType;

  if (currentFiltersData?.drrType !== undefined) state.drrType = currentFiltersData.drrType;

  if (currentFiltersData?.checkType !== undefined) state.checkType = currentFiltersData.checkType;

  return state;
}

type FilterType = WbRnpFilter['type'];

export interface FilterFormState {
  dateValue: { month: number; year?: number };
  sortValue: string;
  filterCategory: string;
  filterValue: string;
  extraCategory: string;
  extraValue: string;
}

interface RnpOptionsResponse {
  filters: Filter[];
  orderings: Ordering[];
  availableMonths: AvailableMonth[];
}

interface RnpFiltersState {
  workspaceId: number | null;
  filters: Filter[];
  orderings: Ordering[];
  availableMonths: AvailableMonth[];
  isLoadingOptions: boolean;
  hasErrorOptions: boolean;
  filterFormState: FilterFormState;
  currentFiltersData: RnpFiltersData | null;
  sid: string;
  checkboxStates: CheckboxStates;

  setWorkspaceId: (id: number | null) => void;
  loadOptions: () => Promise<void>;
  setFilterForm: (partial: Partial<FilterFormState>) => void;
  setSid: (sid: string) => void;
  setCheckboxState: (key: keyof CheckboxStates, value: boolean) => void;
  setFiltersDataPartial: (partial: Partial<RnpFiltersData>) => void;
  resetFilterForm: () => void;
}

const initialCheckboxStates: CheckboxStates = {
  showActualDataCharts: false,
};

function getDefaultDateValue(): FilterFormState['dateValue'] {
  const now = new Date();

  return { month: now.getMonth() + 1, year: now.getFullYear() };
}

function buildCurrentFiltersData(
  state: {
    filterFormState: FilterFormState;
    sid: string;
    filters: Filter[];
    orderings: Ordering[];
  },
  previous: RnpFiltersData | null = null,
): RnpFiltersData {
  const { filterFormState, filters, orderings } = state;
  const { dateValue, sortValue, filterCategory, filterValue, extraCategory, extraValue } =
    filterFormState;

  const activeFilters: RnpFiltersData['filters'] = [];
  const selectedFilter = filters.find((f) => f.label === filterCategory);
  const selectedExtraFilter = filters.find((f) => f.label === extraCategory);

  if (selectedFilter && filterCategory !== ALL_OPTION && filterValue !== ALL_OPTION) {
    if (selectedFilter.type !== 'cabinet') {
      const selectedValue = selectedFilter.values?.find((v) => v.title === filterValue);

      if (selectedValue) {
        activeFilters.push({
          type: selectedFilter.type as FilterType,
          values: [selectedValue.value],
        });
      }
    }
  }

  if (selectedExtraFilter && extraCategory !== ALL_OPTION && extraValue !== ALL_OPTION) {
    if (selectedExtraFilter.type !== 'cabinet') {
      const selectedValue = selectedExtraFilter.values?.find((v) => v.title === extraValue);

      if (selectedValue) {
        activeFilters.push({
          type: selectedExtraFilter.type as FilterType,
          values: [selectedValue.value],
        });
      }
    }
  }

  const selectedOrdering = orderings.find((o) => o.label === sortValue);
  const sortType =
    sortValue === ALL_OPTION ? DEFAULT_SORT_TYPE : (selectedOrdering?.type ?? DEFAULT_SORT_TYPE);

  const inlineFromPrevious =
    previous &&
    (previous.buyoutType !== undefined ||
      previous.drrType !== undefined ||
      previous.checkType !== undefined)
      ? {
          ...(previous.buyoutType !== undefined && { buyoutType: previous.buyoutType }),
          ...(previous.drrType !== undefined && { drrType: previous.drrType }),
          ...(previous.checkType !== undefined && { checkType: previous.checkType }),
        }
      : {};

  return {
    ...DEFAULT_FILTERS,
    ...inlineFromPrevious,
    filters: activeFilters,
    month: dateValue.month,
    year: dateValue.year,
    sort: sortType,
  };
}

export const useRnpFiltersStore = create<RnpFiltersState>((set, get) => ({
  workspaceId: null,
  filters: [],
  orderings: [],
  availableMonths: [],
  isLoadingOptions: false,
  hasErrorOptions: false,
  filterFormState: {
    dateValue: getDefaultDateValue(),
    sortValue: ALL_OPTION,
    filterCategory: ALL_OPTION,
    filterValue: ALL_OPTION,
    extraCategory: ALL_OPTION,
    extraValue: ALL_OPTION,
  },
  currentFiltersData: null,
  sid: '',
  checkboxStates: initialCheckboxStates,

  setWorkspaceId: (id) => {
    const prev = get().workspaceId;

    if (prev === id) return;

    const defaultForm: FilterFormState = {
      dateValue: getDefaultDateValue(),
      sortValue: ALL_OPTION,
      filterCategory: ALL_OPTION,
      filterValue: ALL_OPTION,
      extraCategory: ALL_OPTION,
      extraValue: ALL_OPTION,
    };

    set({
      workspaceId: id,
      filters: [],
      orderings: [],
      availableMonths: [],
      filterFormState: defaultForm,
      currentFiltersData: null,
      sid: '',
    });

    if (id !== null) {
      const persisted = loadPersistedState(id);

      if (persisted) {
        const patch: Partial<RnpFiltersState> = {
          filterFormState: persisted.filterFormState,
          sid: persisted.sid,
          checkboxStates: persisted.checkboxStates,
        };
        const hasInline =
          persisted.buyoutType !== undefined ||
          persisted.drrType !== undefined ||
          persisted.checkType !== undefined;

        if (hasInline) {
          const { dateValue } = persisted.filterFormState;

          patch.currentFiltersData = {
            ...DEFAULT_FILTERS,
            filters: [],
            month: dateValue.month,
            year: dateValue.year ?? new Date().getFullYear(),
            sort: DEFAULT_SORT_TYPE,
            ...(persisted.buyoutType !== undefined && { buyoutType: persisted.buyoutType }),
            ...(persisted.drrType !== undefined && { drrType: persisted.drrType }),
            ...(persisted.checkType !== undefined && { checkType: persisted.checkType }),
          };
        }

        set(patch);
      }

      void get().loadOptions();
    }
  },

  loadOptions: async () => {
    const { workspaceId } = get();

    if (!workspaceId) return;

    set({ isLoadingOptions: true, hasErrorOptions: false });

    try {
      const data = await getWbRnpOptions<RnpOptionsResponse>(workspaceId);
      const orderings = data?.orderings ?? [];
      const defaultSortLabel =
        orderings.find((o) => o.type === DEFAULT_SORT_TYPE)?.label ?? ALL_OPTION;

      set((s) => {
        const newFilters = data?.filters ?? [];
        const nextForm = {
          ...s.filterFormState,
          sortValue:
            s.filterFormState.sortValue === ALL_OPTION
              ? defaultSortLabel
              : s.filterFormState.sortValue,
        };
        const mainFilter = newFilters.find((f) => f.label === nextForm.filterCategory);
        const isMainValueNoLongerInOptions =
          mainFilter &&
          nextForm.filterValue !== ALL_OPTION &&
          !mainFilter.values?.some((v) => v.title === nextForm.filterValue);

        if (isMainValueNoLongerInOptions) {
          nextForm.filterValue = ALL_OPTION;
        }

        const extraFilter = newFilters.find((f) => f.label === nextForm.extraCategory);
        const isExtraValueNoLongerInOptions =
          extraFilter &&
          nextForm.extraValue !== ALL_OPTION &&
          !extraFilter.values?.some((v) => v.title === nextForm.extraValue);

        if (isExtraValueNoLongerInOptions) {
          nextForm.extraValue = ALL_OPTION;
        }

        const nextData = buildCurrentFiltersData(
          {
            ...s,
            filterFormState: nextForm,
            orderings,
            filters: newFilters,
          },
          s.currentFiltersData,
        );
        const keepSameRef = isSameRequestPayload(s.currentFiltersData, nextData);

        return {
          filters: newFilters,
          orderings,
          availableMonths: data?.availableMonths ?? [],
          isLoadingOptions: false,
          filterFormState: nextForm,
          currentFiltersData: keepSameRef ? s.currentFiltersData : nextData,
        };
      });
    } catch (error) {
      console.error('Error fetching RNP options:', error);
      set({ hasErrorOptions: true, isLoadingOptions: false });
    }
  },

  setFilterForm: (partial) => {
    const state = get();
    const { filters } = state;
    let nextForm = { ...state.filterFormState, ...partial };
    let nextSid = state.sid;

    if (partial.filterCategory !== undefined) {
      nextForm = { ...nextForm, filterValue: ALL_OPTION };
      const prevFilter = filters.find((f) => f.label === state.filterFormState.filterCategory);

      if (prevFilter?.type === 'cabinet') nextSid = '';
    }

    if (partial.extraCategory !== undefined) {
      nextForm = { ...nextForm, extraValue: ALL_OPTION };
      const prevFilter = filters.find((f) => f.label === state.filterFormState.extraCategory);

      if (prevFilter?.type === 'cabinet') nextSid = '';
    }

    const prevData = get();
    const nextData = buildCurrentFiltersData(
      {
        ...state,
        filterFormState: nextForm,
        sid: nextSid,
      },
      prevData.currentFiltersData,
    );

    if (prevData.sid !== nextSid) {
      state.setSid(nextSid);
    }

    if (isSameRequestPayload(prevData.currentFiltersData, nextData)) {
      set({ filterFormState: nextForm, sid: nextSid });
    } else {
      set({
        filterFormState: nextForm,
        sid: nextSid,
        currentFiltersData: nextData,
      });
    }

    const currentState = get();

    if (currentState.workspaceId !== null) {
      savePersistedState(
        currentState.workspaceId,
        buildPersistedState(
          nextForm,
          nextSid,
          currentState.checkboxStates,
          currentState.currentFiltersData,
        ),
      );
    }
  },

  setSid: (sid) => {
    const state = get();
    const nextData = buildCurrentFiltersData({ ...state, sid }, state.currentFiltersData);

    set({ sid, currentFiltersData: nextData });

    if (state.workspaceId !== null) {
      savePersistedState(
        state.workspaceId,
        buildPersistedState(state.filterFormState, sid, state.checkboxStates, nextData),
      );
    }
  },

  setCheckboxState: (key, value) =>
    set((s) => {
      const next = { ...s.checkboxStates, [key]: value };

      if (s.workspaceId !== null) {
        savePersistedState(
          s.workspaceId,
          buildPersistedState(s.filterFormState, s.sid, next, s.currentFiltersData),
        );
      }

      return { checkboxStates: next };
    }),

  setFiltersDataPartial: (partial) => {
    const state = get();
    const prev = state.currentFiltersData;
    const next: RnpFiltersData = prev
      ? { ...prev, ...partial }
      : {
          ...DEFAULT_FILTERS,
          filters: [],
          month: new Date().getMonth() + 1,
          sort: DEFAULT_SORT_TYPE,
          ...partial,
        };

    set({ currentFiltersData: next });

    if (state.workspaceId !== null) {
      savePersistedState(
        state.workspaceId,
        buildPersistedState(state.filterFormState, state.sid, state.checkboxStates, next),
      );
    }
  },

  resetFilterForm: () => {
    const state = get();
    const defaultForm: FilterFormState = {
      dateValue: getDefaultDateValue(),
      sortValue: ALL_OPTION,
      filterCategory: ALL_OPTION,
      filterValue: ALL_OPTION,
      extraCategory: ALL_OPTION,
      extraValue: ALL_OPTION,
    };
    const defaultSortLabel =
      state.orderings.find((o) => o.type === DEFAULT_SORT_TYPE)?.label ?? ALL_OPTION;
    const nextForm = {
      ...defaultForm,
      sortValue: defaultSortLabel,
    };
    const nextData = buildCurrentFiltersData(
      {
        ...state,
        filterFormState: nextForm,
        sid: '',
      },
      state.currentFiltersData,
    );

    set({
      filterFormState: nextForm,
      sid: '',
      currentFiltersData: nextData,
    });
    const currentState = get();

    if (currentState.workspaceId !== null) {
      savePersistedState(
        currentState.workspaceId,
        buildPersistedState(
          nextForm,
          '',
          currentState.checkboxStates,
          currentState.currentFiltersData,
        ),
      );
    }
  },
}));
