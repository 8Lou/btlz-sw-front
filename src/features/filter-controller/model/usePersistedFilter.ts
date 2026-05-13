import { useCallback, useRef } from 'react';
import type { FilterSource } from './useFilterController';

export type PersistedFilterState = {
  filterCategory: string;
  filterValue: string;
  extraCategory: string;
  extraValue: string;
  selectedNmIds: string[];
};

const FILTER_KEY_PREFIX = 'filter:';
const CHECKLIST_DATE_KEY_PREFIX = 'date:checklist:';

export function clearPersistedFilters(): void {
  try {
    const keysToRemove: string[] = [];

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);

      if (key?.startsWith(FILTER_KEY_PREFIX) || key?.startsWith(CHECKLIST_DATE_KEY_PREFIX)) {
        keysToRemove.push(key);
      }
    }

    keysToRemove.forEach((key) => localStorage.removeItem(key));
  } catch (e) {
    console.warn('[filter-persist] Не удалось очистить сохраненные фильтры и дату:', e);
  }
}

function readFromStorage(key: string): PersistedFilterState | null {
  try {
    const raw = localStorage.getItem(key);

    if (!raw) return null;

    return JSON.parse(raw) as PersistedFilterState;
  } catch (e) {
    console.warn('[filter-persist] Не удалось прочитать фильтры:', e);

    return null;
  }
}

function writeToStorage(key: string, state: PersistedFilterState): void {
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch (e) {
    console.warn('[filter-persist] Не удалось сохранить фильтры:', e);
  }
}

function isValidCategory(category: string, filterSources: FilterSource[] | undefined): boolean {
  if (!category) return true;

  return filterSources?.some((f) => f.label === category) ?? false;
}

function isValidValue(
  value: string,
  category: string,
  filterSources: FilterSource[] | undefined,
): boolean {
  if (!value || !category) return true;

  const source = filterSources?.find((f) => f.label === category);

  return source?.values.some((v) => v.title === value) ?? false;
}

export type UsePersistedFilterOptions = {
  persistKey: string | undefined;
  filterSources: FilterSource[] | undefined;
  nmIdToInternalId: (nmId: string) => number | undefined;
};

export type UsePersistedFilterResult = {
  loadFromStorage: () => {
    filterCategory: string;
    filterValue: string;
    extraCategory: string;
    extraValue: string;
    restoredSkuIds: number[];
  } | null;
  saveToStorage: (state: {
    filterCategory: string;
    filterValue: string;
    extraCategory: string;
    extraValue: string;
    selectedSkuIds: number[];
    allSearchItemsMeta: Map<number, { type: string; value: string }>;
  }) => void;
};

export function usePersistedFilter({
  persistKey,
  filterSources,
  nmIdToInternalId,
}: UsePersistedFilterOptions): UsePersistedFilterResult {
  const restoredRef = useRef(false);

  const loadFromStorage = useCallback((): ReturnType<
    UsePersistedFilterResult['loadFromStorage']
  > => {
    if (!persistKey || !filterSources || restoredRef.current) return null;

    const saved = readFromStorage(persistKey);

    if (!saved) return null;

    restoredRef.current = true;

    const filterCategory = isValidCategory(saved.filterCategory, filterSources)
      ? saved.filterCategory
      : '';
    const filterValue =
      filterCategory && isValidValue(saved.filterValue, filterCategory, filterSources)
        ? saved.filterValue
        : '';
    const extraCategory = isValidCategory(saved.extraCategory, filterSources)
      ? saved.extraCategory
      : '';
    const extraValue =
      extraCategory && isValidValue(saved.extraValue, extraCategory, filterSources)
        ? saved.extraValue
        : '';

    const restoredSkuIds = (saved.selectedNmIds ?? [])
      .map(nmIdToInternalId)
      .filter((id): id is number => id !== undefined);

    return { filterCategory, filterValue, extraCategory, extraValue, restoredSkuIds };
  }, [persistKey, filterSources, nmIdToInternalId]);

  const saveToStorage = useCallback(
    ({
      filterCategory,
      filterValue,
      extraCategory,
      extraValue,
      selectedSkuIds,
      allSearchItemsMeta,
    }: Parameters<UsePersistedFilterResult['saveToStorage']>[0]) => {
      if (!persistKey) return;

      const selectedNmIds = selectedSkuIds
        .map((id) => {
          const entry = allSearchItemsMeta.get(id);

          return entry?.type === 'nmId' ? entry.value : undefined;
        })
        .filter((nmId): nmId is string => nmId !== undefined);

      writeToStorage(persistKey, {
        filterCategory,
        filterValue,
        extraCategory,
        extraValue,
        selectedNmIds,
      });
    },
    [persistKey],
  );

  return { loadFromStorage, saveToStorage };
}
