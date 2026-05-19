import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { SkuItem } from '@/features/sku-select';
import type { FilterPopoverContentType } from '@/shared/ui/filter-popover';
import { usePersistedFilter } from './usePersistedFilter';

export type FilterSource = {
  label: string;
  type: string;
  values: Array<{
    title: string;
    value: string;
    vendorCode?: string;
    imageUrl?: string;
    sid?: string;
    isActive?: boolean | null;
  }>;
};

export type UseFilterControllerOptions = {
  filterSources: FilterSource[] | undefined;
  skuFilterSources?: FilterSource[] | undefined;
  onCategoryFiltersChange?: (resolved: Record<string, string[]> | null) => void;
  isSingleSelect?: boolean;
  persistKey?: string;
  onRestored?: (nmId: string | undefined) => void;
  /** Все восстановленные nmId из localStorage (для экранов с мультивыбором). */
  onRestoredNmIds?: (nmIds: string[]) => void;
  /**Поднять выбор SKU из внешнего списка nmId (например запланированные SKU). */
  selectedNmIdsSeed?: string[];
  /**Поднять выбор SKU из внешнего списка внутренних id. */
  selectedSkuIdsSeed?: number[];
  /** Когда true — один раз за открытие попапа выставить выбранные SKU из selectedNmIdsSeed
   * (после того как появится filterSources).*/
  applySeedWhileActive?: boolean;
  /** чтобы не ограничивать лист отображаемых SKU фильтрами, передавать false. */
  restrictToSkuItems?: boolean;
};

function resolveSkuItems(
  sources: FilterSource[] | undefined,
  searchItems: SkuItem[],
  meta: Map<number, { type: string; value: string }>,
): SkuItem[] {
  const nmIdValues = sources?.find((f) => f.type === 'nmId')?.values ?? [];

  return nmIdValues.flatMap((v) => {
    const item = searchItems.find((i) => i.nmId === v.value && meta.get(i.id)?.type === 'nmId');

    return item ? [item] : [];
  });
}

function resolveSkuIdsByNmIds(
  filterSources: FilterSource[] | undefined,
  nmIds: string[] | undefined,
): number[] | null {
  if (!nmIds?.length) return null;

  const nmIdSet = new Set(nmIds);
  const ids: number[] = [];
  let id = 0;

  for (const filter of filterSources ?? []) {
    for (const value of filter.values) {
      if (filter.type === 'nmId' && nmIdSet.has(value.value)) {
        ids.push(id);
      }

      id++;
    }
  }

  return ids;
}

export function useFilterController({
  filterSources,
  skuFilterSources,
  onCategoryFiltersChange,
  isSingleSelect,
  persistKey,
  onRestored,
  onRestoredNmIds,
  selectedNmIdsSeed,
  selectedSkuIdsSeed,
  applySeedWhileActive,
  restrictToSkuItems = true,
}: UseFilterControllerOptions): {
  filterProps: Omit<FilterPopoverContentType, 'onApply' | 'onReset'>;
  reset: () => void;
  resetAll: () => void;
  persist: () => void;
  selectedNmId: string | undefined;
  getSelectedNmId: () => string | undefined;
  getSelectedNmIds: () => string[];
  getSelectedSkuItems: () => SkuItem[];
  getAllSkuItems: () => SkuItem[];
} {
  const [categories, setCategories] = useState<[string, string]>(['', '']);
  const [values, setValues] = useState<[string, string]>(['', '']);
  const [selectedSkuIds, setSelectedSkuIds] = useState<number[]>([]);
  const [committedSkuIds, setCommittedSkuIds] = useState<number[]>([]);
  const pendingIdsRef = useRef<number[] | null>(null);
  const [searchValue, setSearchValue] = useState('');
  const [selectedSearchIds, setSelectedSearchIds] = useState<number[]>([]);
  const selectionSeedAppliedRef = useRef(false);

  const nmIdToInternalId = useCallback(
    (nmId: string): number | undefined => {
      const found = (filterSources ?? [])
        .flatMap((f) => f.values.map((v, _) => ({ type: f.type, value: v.value, label: v.title })))
        .find((v) => v.type === 'nmId' && v.value === nmId);

      if (!found) return undefined;

      let id = 0;

      for (const f of filterSources ?? []) {
        for (const v of f.values) {
          if (f.type === 'nmId' && v.value === nmId) return id;

          id++;
        }
      }

      return undefined;
    },
    [filterSources],
  );

  const { loadFromStorage, saveToStorage } = usePersistedFilter({
    persistKey,
    filterSources,
    nmIdToInternalId,
  });

  const allCategoryOptions = useMemo(
    () => filterSources?.filter((f) => f.type !== 'nmId').map((f) => f.label) ?? [],
    [filterSources],
  );

  const categoryOptions = useMemo<[string[], string[]]>(
    () => [
      allCategoryOptions.filter((label) => label !== categories[1]),
      allCategoryOptions.filter((label) => label !== categories[0]),
    ],
    [allCategoryOptions, categories],
  );

  const valueOptions = useMemo<[string[], string[]]>(() => {
    const opts = (cat: string) =>
      cat ? (filterSources?.find((f) => f.label === cat)?.values.map((v) => v.title) ?? []) : [];

    return [opts(categories[0]), opts(categories[1])];
  }, [filterSources, categories]);

  const { allSearchItems, allSearchItemsMeta } = useMemo(() => {
    const items: SkuItem[] = [];
    const meta = new Map<number, { type: string; value: string }>();
    let id = 0;

    for (const f of filterSources ?? []) {
      for (const v of f.values) {
        items.push({
          id,
          title: v.title,
          nmId: v.value,
          vendorCode: v.vendorCode ?? '',
          imageUrl: v.imageUrl,
          sid: v.sid,
          isActive: v.isActive,
        });
        meta.set(id, { type: f.type, value: v.value });
        id++;
      }
    }

    return { allSearchItems: items, allSearchItemsMeta: meta };
  }, [filterSources]);

  const skuItems = useMemo(
    () => resolveSkuItems(skuFilterSources ?? filterSources, allSearchItems, allSearchItemsMeta),
    [skuFilterSources, filterSources, allSearchItems, allSearchItemsMeta],
  );

  const _baseSkuItems = useMemo(
    () => resolveSkuItems(filterSources, allSearchItems, allSearchItemsMeta),
    [filterSources, allSearchItems, allSearchItemsMeta],
  );

  useEffect(() => {
    if (!restrictToSkuItems) return;

    setSelectedSkuIds((prev) => {
      if (prev.length === 0) return prev;

      const valid = prev.filter((id) => skuItems.some((item) => item.id === id));

      return valid.length !== prev.length ? valid : prev;
    });
  }, [restrictToSkuItems, skuItems]);

  useEffect(() => {
    if (!filterSources) return;

    const restored = loadFromStorage();

    if (!restored) {
      onRestored?.(undefined);

      return;
    }

    if (!isSingleSelect) {
      setCategories([restored.filterCategory, restored.extraCategory]);
      setValues([restored.filterValue, restored.extraValue]);
    }

    if (restored.restoredSkuIds.length > 0) {
      setSelectedSkuIds(restored.restoredSkuIds);
      setCommittedSkuIds(restored.restoredSkuIds);
      setSelectedSearchIds(restored.restoredSkuIds);
    }

    const firstId = restored.restoredSkuIds[0];
    const restoredNmId =
      firstId !== undefined
        ? (() => {
            const entry = allSearchItemsMeta.get(firstId);

            return entry?.type === 'nmId' ? entry.value : undefined;
          })()
        : undefined;

    onRestored?.(restoredNmId);

    if (restored.restoredSkuIds.length > 0) {
      const restoredNmIds = restored.restoredSkuIds
        .map((id) => {
          const entry = allSearchItemsMeta.get(id);

          return entry?.type === 'nmId' ? entry.value : undefined;
        })
        .filter((nmId): nmId is string => nmId !== undefined);

      onRestoredNmIds?.(restoredNmIds);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterSources]);

  useEffect(() => {
    if (!applySeedWhileActive) {
      selectionSeedAppliedRef.current = false;

      return;
    }

    if (!filterSources?.length) {
      return;
    }

    if (selectionSeedAppliedRef.current) {
      return;
    }

    const ids =
      selectedSkuIdsSeed !== undefined
        ? [...selectedSkuIdsSeed]
        : resolveSkuIdsByNmIds(filterSources, selectedNmIdsSeed);

    if (ids === null) {
      return;
    }

    setSelectedSkuIds(ids);
    setCommittedSkuIds(ids);
    setSelectedSearchIds(ids);
    pendingIdsRef.current = null;
    selectionSeedAppliedRef.current = true;
  }, [applySeedWhileActive, filterSources, selectedNmIdsSeed, selectedSkuIdsSeed]);

  const getSkuItemsByIds = useCallback(
    (ids: number[]): SkuItem[] => {
      const selectedIds = new Set(ids);

      return _baseSkuItems.filter((item) => selectedIds.has(item.id));
    },
    [_baseSkuItems],
  );

  const filteredSearchItems = useMemo<SkuItem[]>(() => {
    if (!searchValue) return allSearchItems;

    const q = searchValue.toLowerCase();

    return allSearchItems.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.nmId.toLowerCase().includes(q) ||
        item.vendorCode?.toLowerCase().includes(q),
    );
  }, [allSearchItems, searchValue]);

  const reset = () => {
    setCategories(['', '']);
    setValues(['', '']);
    setSelectedSkuIds(committedSkuIds);
    setSearchValue('');
    setSelectedSearchIds([]);
  };

  const resetAll = useCallback(() => {
    if (persistKey) {
      try {
        localStorage.removeItem(persistKey);
      } catch (e) {
        console.warn('Не удалось очистить фильтры:', e);
      }
    }

    setCategories(['', '']);
    setValues(['', '']);
    setSelectedSkuIds([]);
    setCommittedSkuIds([]);
    setSearchValue('');
    setSelectedSearchIds([]);
    pendingIdsRef.current = null;
  }, [persistKey]);

  const handleSearchApply = useCallback(
    (ids: number[]) => {
      setSelectedSearchIds(ids);
      const selectedNmIds = new Set(
        ids
          .map((id) => allSearchItems.find((i) => i.id === id)?.nmId)
          .filter((nmId): nmId is string => !!nmId),
      );
      const newSkuIds = allSearchItems
        .filter((i) => allSearchItemsMeta.get(i.id)?.type === 'nmId' && selectedNmIds.has(i.nmId))
        .map((i) => i.id);

      setSelectedSkuIds((prev) => {
        const shownIds = new Set(filteredSearchItems.map((i) => i.id));
        const notShown = prev.filter((id) => !shownIds.has(id));

        return [...new Set([...notShown, ...newSkuIds])];
      });
      setSearchValue('');
    },
    [allSearchItems, allSearchItemsMeta, filteredSearchItems],
  );

  const handleSkuApply = useCallback(
    (ids: number[]) => {
      const notInView = selectedSkuIds.filter((id) => !skuItems.some((item) => item.id === id));
      const newIds = [...new Set([...notInView, ...ids])];

      pendingIdsRef.current = newIds;
      setSelectedSkuIds(newIds);

      const searchNotInView = selectedSearchIds.filter(
        (id) => !skuItems.some((item) => item.id === id),
      );

      setSelectedSearchIds([...new Set([...searchNotInView, ...ids])]);
    },
    [selectedSkuIds, selectedSearchIds, skuItems],
  );

  const filterProps: Omit<FilterPopoverContentType, 'onApply' | 'onReset'> = {
    isSingleSelect,
    filterCategory: categories[0],
    onFilterCategoryChange: (v) => {
      setCategories([v, categories[1]]);
      setValues(['', values[1]]);
    },
    filterCategoryOptions: categoryOptions[0],
    filterValue: values[0],
    onFilterValueChange: (v) => setValues([v, values[1]]),
    filterValueOptions: valueOptions[0],
    filterValueDisabled: !categories[0],
    extraCategory: categories[1],
    onExtraCategoryChange: (v) => {
      setCategories([categories[0], v]);
      setValues([values[0], '']);
    },
    extraCategoryOptions: categoryOptions[1],
    extraValue: values[1],
    onExtraValueChange: (v) => setValues([values[0], v]),
    extraValueOptions: valueOptions[1],
    extraValueDisabled: !categories[1],
    filterSources,
    onCategoryFiltersChange,
    searchValue,
    onSearchChange: (e) => setSearchValue(e.target.value),
    searchItems: filteredSearchItems,
    selectedSearchIds,
    onSearchApply: handleSearchApply,
    skuItems,
    selectedSkuIds,
    onSkuApply: handleSkuApply,
    onSingleSkuSelect: (item) => {
      setSelectedSearchIds([item.id]);
    },
  };

  const selectedNmId = useMemo(() => {
    const firstSelectedId = selectedSkuIds[0];

    if (firstSelectedId === undefined) return undefined;

    const entry = allSearchItemsMeta.get(firstSelectedId);

    if (entry?.type !== 'nmId') return undefined;

    return entry.value;
  }, [selectedSkuIds, allSearchItemsMeta]);

  const getSelectedNmId = useCallback((): string | undefined => {
    const ids = pendingIdsRef.current ?? selectedSkuIds;
    const firstId = ids[0];

    if (firstId === undefined) return undefined;

    const entry = allSearchItemsMeta.get(firstId);

    return entry?.type === 'nmId' ? entry.value : undefined;
  }, [selectedSkuIds, allSearchItemsMeta]);

  const getSelectedNmIds = useCallback((): string[] => {
    const ids = pendingIdsRef.current ?? selectedSkuIds;
    const nmIds: string[] = [];

    for (const id of ids) {
      const entry = allSearchItemsMeta.get(id);

      if (entry?.type === 'nmId') nmIds.push(entry.value);
    }

    return nmIds;
  }, [selectedSkuIds, allSearchItemsMeta]);

  const getSelectedSkuItems = useCallback((): SkuItem[] => {
    const ids = pendingIdsRef.current ?? selectedSkuIds;

    return getSkuItemsByIds(ids);
  }, [getSkuItemsByIds, selectedSkuIds]);

  const getAllSkuItems = useCallback((): SkuItem[] => _baseSkuItems, [_baseSkuItems]);

  const persist = useCallback(() => {
    const idsToSave = pendingIdsRef.current ?? selectedSkuIds;

    setCommittedSkuIds(idsToSave);
    setSearchValue('');
    saveToStorage({
      filterCategory: isSingleSelect ? '' : categories[0],
      filterValue: isSingleSelect ? '' : values[0],
      extraCategory: isSingleSelect ? '' : categories[1],
      extraValue: isSingleSelect ? '' : values[1],
      selectedSkuIds: idsToSave,
      allSearchItemsMeta,
    });
  }, [saveToStorage, isSingleSelect, categories, values, selectedSkuIds, allSearchItemsMeta]);

  return {
    filterProps,
    reset,
    resetAll,
    persist,
    selectedNmId,
    getSelectedNmId,
    getSelectedNmIds,
    getSelectedSkuItems,
    getAllSkuItems,
  };
}
