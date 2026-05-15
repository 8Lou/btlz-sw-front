'use client';

import { useAuthRedirect } from '@/hooks/useAuthRedirect';
import InvalidWorkspaceId from '@/shared/ui/layouts/InvalidWorkspaceId';
import LayoutTablePage from '@/shared/ui/layouts/LayoutTablePage';
import { useSingleSorting } from '@/widgets/table/sorting';
import { useQueryClient } from '@tanstack/react-query';
import {
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type VisibilityState,
} from '@tanstack/react-table';
import {
  MonthlyPlanningFilters,
  MonthlyPlanningUpsertItem,
  PlanType,
  DrrType,
} from './model/types';
import { useMonthlyPlanningData } from './model/tableHooks';
import {
  getInitialFilters,
  filterRow,
  MONTHLY_PLANNING_DEFAULT_PRODUCT_FILTERS,
} from './utils/filterHelpers';
import type { FilterSource } from '@/features/filter-controller';
import { useFilterController } from '@/features/filter-controller';
import type { FilterPopoverRenderContext } from '@/shared/ui/filter-popover/FilterPopoverTrigger';
import {
  PLANNING_TABLE_BLOCKS,
  PLANNING_ROW_BLOCKS,
  composeColumnsWithSectionBars,
  composeRowsByBlocks,
  composeSections,
} from './blocks';
import { getColumnVisibilityFromExpandedSections } from '@/shared/ui/section-bar-table';
import type { MonthlyPlanningRow } from './model/MonthlyPlanningRow';
import { TableDataProvider } from './context/TableDataContext';
import {
  getMonthlyPlanningListQueryKey,
  monthlyPlanningQueryKeys,
  removePlannedSkusFromCache,
} from './model/useMonthlyPlanningQuery';
import MonthlyPlanningTable from './ui/MonthlyPlanningTable';
import MonthlyPlanningHeader from './ui/MonthlyPlanningHeader';
import { TableStartScreen } from '@/shared/ui/table-start-screen';

import './styles.module.scss';
import { useParams } from 'next/navigation';
import {
  useCallback,
  useDeferredValue,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  addSkusToMonth,
  ApiError,
  getSkuSelectorData,
  removeSkusFromMonth,
  USE_MONTHLY_PLANNING_MOCK,
} from '@/api';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { ToastType } from '@/contexts/ToastContext/types';
import {
  skuSelectorResponseToFilterSources,
  filterFilterSourcesToPlannedNmIds,
} from './lib/planMonthSkuFilterSources';
import { nullsLastSorting } from './lib/sorting';
import {
  getDefaultExpandedSections,
  loadExpandedSections,
  saveExpandedSections,
} from './model/expandedSectionsStorage';
import { loadPlanningPeriod, savePlanningPeriod } from './model/planningPeriodStorage';
import { scrollSectionToggleIntoView } from './lib/scrollSectionToggleIntoView';
import { useMonthlyPlanningUpsertQueue } from './hooks/useMonthlyPlanningUpsertQueue';
import { useResetCellOptimisticStoreOnContextChange } from './hooks/useResetCellOptimisticStoreOnContextChange';
import { useMonthPlanningTableVisibility } from './hooks/useMonthPlanningTableVisibility';
import { useCellOptimisticStore } from './store/cellOptimisticStore';
import { useForecastLocalPersistence } from './store/forecastLocalPersistence';

const TABLE_DEFAULT_COLUMN = {
  sortingFn: nullsLastSorting,
};

const PINNED_COLUMNS = ['product', 'nm_id'] as const;
const FACT_DATA_SECTION_ID = 'fact_data';

// Секции, состояние которых синхронизируется с чекбоксом «Понедельный расчёт плана».
const WEEKLY_SECTION_IDS = [
  'weekly_plan_calculation',
  'orders_plan',
  'buyouts_plan',
  'plan_by_week2',
] as const;

export default function MonthlyPlanningPage() {
  const { isAuth } = useAuthRedirect();
  const { id } = useParams();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
    nm_id: false,
    from_season_plan: false,
  });
  const [isAddSkuModalOpen, setIsAddSkuModalOpen] = useState(false);
  const [addSkuRemoveConfirm, setAddSkuRemoveConfirm] = useState<{
    ctx: FilterPopoverRenderContext;
    selectedNmIds: number[];
  } | null>(null);
  const [isAddSkuRemoveConfirmLoading, setIsAddSkuRemoveConfirmLoading] = useState(false);
  const [filters, setFilters] = useState<MonthlyPlanningFilters>(getInitialFilters);
  const planningMonth = filters.month ?? new Date().getMonth() + 1;
  const planningYear = filters.year ?? new Date().getFullYear();
  const [sorting, handleSortingChange] = useSingleSorting({ id: 'nm_id', desc: false });
  const sectionConfigs = useMemo(() => composeSections(PLANNING_TABLE_BLOCKS), []);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>(() =>
    getDefaultExpandedSections(sectionConfigs),
  );

  const workspaceId = useMemo(() => {
    if (typeof id !== 'string' || id.trim() === '') return undefined;

    const parsedId = Number(id);

    return isNaN(parsedId) ? undefined : parsedId;
  }, [id]);

  const [storageReadyWorkspaceId, setStorageReadyWorkspaceId] = useState<number | null>(null);

  useLayoutEffect(() => {
    if (workspaceId === undefined) {
      setStorageReadyWorkspaceId(null);

      return;
    }

    const loaded = loadExpandedSections(workspaceId, sectionConfigs);

    if (loaded) setExpandedSections(loaded);

    const loadedPlanningPeriod = loadPlanningPeriod(workspaceId);

    if (loadedPlanningPeriod) {
      setFilters((prev) => {
        if (prev.month === loadedPlanningPeriod.month && prev.year === loadedPlanningPeriod.year) {
          return prev;
        }

        return {
          ...prev,
          month: loadedPlanningPeriod.month,
          year: loadedPlanningPeriod.year,
        };
      });
    }

    setStorageReadyWorkspaceId(workspaceId);
  }, [workspaceId, sectionConfigs]);

  useEffect(() => {
    if (workspaceId === undefined || storageReadyWorkspaceId !== workspaceId) return;

    saveExpandedSections(workspaceId, expandedSections);
  }, [expandedSections, storageReadyWorkspaceId, workspaceId]);

  useEffect(() => {
    if (workspaceId === undefined || storageReadyWorkspaceId !== workspaceId) return;

    savePlanningPeriod(workspaceId, { month: planningMonth, year: planningYear });
  }, [planningMonth, planningYear, storageReadyWorkspaceId, workspaceId]);

  const [filtersData, setFiltersData] = useState<FilterSource[] | undefined>();
  const [appliedFiltersData, setAppliedFiltersData] = useState<FilterSource[] | undefined>();

  useResetCellOptimisticStoreOnContextChange({
    workspaceId,
    month: planningMonth,
    year: planningYear,
  });

  useForecastLocalPersistence(workspaceId, planningMonth, planningYear);

  const handleCategoryFiltersChange = useCallback(
    (resolved: Record<string, string[]> | null) => {
      if (!workspaceId) return;

      if (!resolved) {
        setAppliedFiltersData(undefined);

        return;
      }

      getSkuSelectorData(workspaceId, planningMonth, planningYear, {
        mode: 'filter',
        category: resolved.category?.[0],
        tradeMark: resolved.tradeMark?.[0],
        tag: resolved.tag?.[0],
        splice: resolved.splice?.[0],
        cabinet: resolved.cabinet?.[0],
      })
        .then(skuSelectorResponseToFilterSources)
        .then(setAppliedFiltersData);
    },
    [workspaceId, planningMonth, planningYear],
  );

  const [addSkuAppliedFiltersData, setAddSkuAppliedFiltersData] = useState<
    FilterSource[] | undefined
  >();

  const handleAddSkuCategoryFiltersChange = useCallback(
    (resolved: Record<string, string[]> | null) => {
      if (!workspaceId) return;

      if (!resolved) {
        setAddSkuAppliedFiltersData(undefined);

        return;
      }

      getSkuSelectorData(workspaceId, planningMonth, planningYear, {
        mode: 'manage',
        category: resolved.category?.[0],
        tradeMark: resolved.tradeMark?.[0],
        tag: resolved.tag?.[0],
        splice: resolved.splice?.[0],
        cabinet: resolved.cabinet?.[0],
      })
        .then(skuSelectorResponseToFilterSources)
        .then(setAddSkuAppliedFiltersData);
    },
    [workspaceId, planningMonth, planningYear],
  );

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const {
    monthlyPlanningData,
    plannedNmIds,
    isPlaceholderData,
    totals,
    isLoading,
    isLoadingMore,
    hasMore,
    loadMore,
  } = useMonthlyPlanningData(filters, workspaceId);

  /** Перезагружаем sku-selector при изменении набора SKU в плане */
  const plannedNmIdsSignature = useMemo(
    () => [...plannedNmIds].sort((a, b) => a - b).join(),
    [plannedNmIds],
  );

  useEffect(() => {
    if (!workspaceId) return;

    setAppliedFiltersData(undefined);
    getSkuSelectorData(workspaceId, planningMonth, planningYear, { mode: 'manage' })
      .then(skuSelectorResponseToFilterSources)
      .then(setFiltersData);
  }, [workspaceId, planningMonth, planningYear, plannedNmIdsSignature]);

  /** В попапе «Фильтр» только товары, уже добавленные в план месяца */
  const productFilterSources = useMemo(
    () => filterFilterSourcesToPlannedNmIds(filtersData, plannedNmIds),
    [filtersData, plannedNmIds],
  );

  const productSkuFilterSources = useMemo(
    () => filterFilterSourcesToPlannedNmIds(appliedFiltersData ?? filtersData, plannedNmIds),
    [appliedFiltersData, filtersData, plannedNmIds],
  );

  const { filterProps, persist, getSelectedNmIds, resetAll } = useFilterController({
    filterSources: productFilterSources,
    skuFilterSources: productSkuFilterSources,
    onCategoryFiltersChange: handleCategoryFiltersChange,
    isSingleSelect: false,
    persistKey: workspaceId
      ? `filter:monthly-planning:${workspaceId}:${planningYear}-${planningMonth}`
      : undefined,
    onRestoredNmIds: (nmIds) => {
      if (nmIds.length > 0) {
        setFilters((prev) => ({
          ...prev,
          ...MONTHLY_PLANNING_DEFAULT_PRODUCT_FILTERS,
          nmId: nmIds,
        }));
      }
    },
  });

  useEffect(() => {
    if (!filters.nmId?.length || !plannedNmIds.length) return;

    const allowed = new Set(plannedNmIds);
    const allowedNmIds = filters.nmId.filter((id) => {
      const n = Number(id);

      return Number.isFinite(n) && allowed.has(n);
    });

    if (allowedNmIds.length !== filters.nmId.length) {
      setFilters((prev) => ({ ...prev, nmId: allowedNmIds }));
    }
  }, [plannedNmIds, filters.nmId]);

  const handleFilterApply = useCallback(
    (ctx: FilterPopoverRenderContext) => {
      persist();
      const nmIds = getSelectedNmIds();

      setFilters((prev) => ({
        ...prev,
        ...MONTHLY_PLANNING_DEFAULT_PRODUCT_FILTERS,
        nmId: nmIds,
      }));
      ctx.close();
    },
    [persist, getSelectedNmIds],
  );

  const handleFilterReset = useCallback(
    (ctx: FilterPopoverRenderContext) => {
      resetAll();
      setAppliedFiltersData(undefined);

      if (workspaceId) {
        getSkuSelectorData(workspaceId, planningMonth, planningYear, { mode: 'filter' })
          .then(skuSelectorResponseToFilterSources)
          .then(setFiltersData);
      }

      setFilters((prev) => ({ ...prev, ...MONTHLY_PLANNING_DEFAULT_PRODUCT_FILTERS }));
      ctx.close();
    },
    [resetAll, workspaceId, planningMonth, planningYear],
  );

  const addSkuSelectedNmIdsSeed = useMemo(() => plannedNmIds.map(String), [plannedNmIds]);

  const {
    filterProps: addSkuFilterPropsBase,
    persist: addSkuPersist,
    getSelectedNmIds: addSkuGetSelectedNmIds,
    resetAll: addSkuResetAll,
  } = useFilterController({
    filterSources: filtersData,
    skuFilterSources: addSkuAppliedFiltersData ?? filtersData,
    onCategoryFiltersChange: handleAddSkuCategoryFiltersChange,
    isSingleSelect: false,
    persistKey: undefined,
    selectedNmIdsSeed: addSkuSelectedNmIdsSeed,
    applySeedWhileActive: isAddSkuModalOpen,
    restrictToSkuItems: false,
  });

  const addSkuFilterProps = useMemo(
    () => ({
      ...addSkuFilterPropsBase,
      skuPriorityNmIds: plannedNmIds.map(String),
    }),
    [addSkuFilterPropsBase, plannedNmIds],
  );

  const [localData, setLocalData] = useState<MonthlyPlanningRow[]>([]);

  useEffect(() => {
    if (!isPlaceholderData) {
      setLocalData(monthlyPlanningData);
      // Canonical обновился — снимаем те optimistic patches, чьи значения уже совпали.
      useCellOptimisticStore.getState().clearMatching(monthlyPlanningData);
    }
  }, [monthlyPlanningData, isPlaceholderData]);

  useEffect(() => {
    if (isPlaceholderData || monthlyPlanningData.length === 0) return;

    const firstRow = monthlyPlanningData[0];

    setFilters((prev) => {
      let next = prev;

      if (prev.isWeeklyCalculation === undefined) {
        next = { ...next, isWeeklyCalculation: firstRow.isDetailedByWeeks };
      }

      if (prev.planType === undefined && firstRow.planType) {
        if (next === prev) next = { ...next };

        next.planType = firstRow.planType as PlanType;
      }

      if (prev.drrType === undefined && firstRow.drrType) {
        if (next === prev) next = { ...next };

        next.drrType = firstRow.drrType as DrrType;
      }

      return next;
    });
  }, [monthlyPlanningData, isPlaceholderData]);

  const weeklyCalcSyncedRef = useRef(false);
  const weeklyCalculationPrevRef = useRef<MonthlyPlanningFilters['isWeeklyCalculation']>(undefined);

  useEffect(() => {
    if (filters.isWeeklyCalculation === undefined) return;

    if (!weeklyCalcSyncedRef.current) {
      weeklyCalcSyncedRef.current = true;

      return;
    }

    if (workspaceId) {
      queryClient.invalidateQueries({ queryKey: monthlyPlanningQueryKeys.all });
    }
  }, [filters.isWeeklyCalculation, workspaceId, queryClient]);

  // Оптимистичные правки идут в отдельный zustand-стор, а не в page.tsx state —
  // чтобы редактирование одной ячейки НЕ ререндерило всю таблицу. Stable callback ⇒
  // TableDataProvider context не пересоздаётся; ячейки подписываются точечно на патч.
  const updateRowData = useCallback((nmId: number, updates: Partial<MonthlyPlanningRow>) => {
    useCellOptimisticStore.getState().applyPatch(nmId, updates);
  }, []);

  // Чекбокс «Понедельный расчёт плана» сворачивает/разворачивает понедельные секции.
  // Первое зафиксированное значение фильтра не трогает expandedSections — сохраняем localStorage.
  useEffect(() => {
    const cur = filters.isWeeklyCalculation;

    if (cur === undefined) {
      weeklyCalculationPrevRef.current = undefined;

      return;
    }

    const prev = weeklyCalculationPrevRef.current;

    if (prev === undefined) {
      weeklyCalculationPrevRef.current = cur;

      return;
    }

    if (prev === cur) {
      return;
    }

    weeklyCalculationPrevRef.current = cur;
    const shouldExpand = cur === true;

    setExpandedSections((previous) => {
      const next = { ...previous };

      for (const sectionId of WEEKLY_SECTION_IDS) {
        next[sectionId] = shouldExpand;
      }

      return next;
    });
  }, [filters.isWeeklyCalculation]);

  const planningMutationQueueRef = useRef<Promise<void>>(Promise.resolve());

  const enqueuePlanningMutation = useCallback((fn: () => Promise<void>) => {
    const run = planningMutationQueueRef.current.then(() => fn());

    planningMutationQueueRef.current = run.catch(() => {});

    return run;
  }, []);

  const filtersRef = useRef(filters);

  useEffect(() => {
    filtersRef.current = filters;
  }, [filters]);

  const plannedNmIdsRef = useRef(plannedNmIds);

  useEffect(() => {
    plannedNmIdsRef.current = plannedNmIds;
  }, [plannedNmIds]);

  const getListQueryKey = useCallback(() => {
    if (workspaceId === undefined) return undefined;

    return getMonthlyPlanningListQueryKey(workspaceId, filtersRef.current, plannedNmIdsRef.current);
  }, [workspaceId]);

  const getRecomputeContext = useCallback(
    () => ({
      planType: filtersRef.current.planType,
      drrType: filtersRef.current.drrType,
      isDetailedByWeeks: filtersRef.current.isWeeklyCalculation,
    }),
    [],
  );

  const runMonthlyPlanningUpsert = useMonthlyPlanningUpsertQueue({
    workspaceId,
    month: planningMonth,
    year: planningYear,
    queryClient,
    getListQueryKey,
    getRecomputeContext,
  });

  const handleUpsertAndRefetch = useCallback(
    async (items: Omit<MonthlyPlanningUpsertItem, 'date'>[]) => {
      // Очередь сама патчит react-query кэш через setQueryData; useEffect на monthlyPlanningData
      // подхватит изменения и обновит localData без явного reset.
      await runMonthlyPlanningUpsert(items);
    },
    [runMonthlyPlanningUpsert],
  );

  const handleApplySkuSelection = useCallback(
    async (selectedNmIds: number[]) => {
      if (!workspaceId) return;

      const monthNum = filters.month ?? new Date().getMonth() + 1;
      const year = filters.year ?? new Date().getFullYear();

      const toAdd = selectedNmIds.filter((id) => !plannedNmIds.includes(id));
      const toRemove = plannedNmIds.filter((id) => !selectedNmIds.includes(id));

      await Promise.all([
        toAdd.length > 0 ? addSkusToMonth(workspaceId, monthNum, year, toAdd) : Promise.resolve(),
        toRemove.length > 0
          ? removeSkusFromMonth(workspaceId, monthNum, year, toRemove)
          : Promise.resolve(),
      ]);

      if (!USE_MONTHLY_PLANNING_MOCK) {
        if (toAdd.length > 0) {
          queryClient.invalidateQueries({ queryKey: monthlyPlanningQueryKeys.all });
        } else if (toRemove.length > 0) {
          removePlannedSkusFromCache(queryClient, {
            workspaceId,
            month: monthNum,
            year,
            removedNmIds: toRemove,
          });
        }
      }
    },
    [workspaceId, filters.month, filters.year, plannedNmIds, queryClient],
  );

  const showAddSkuApplyError = useCallback(
    (err: unknown) => {
      const message =
        err instanceof ApiError
          ? err.message
          : 'Не удалось сохранить выбор SKU. Попробуйте ещё раз.';

      showToast(message, ToastType.Error);
    },
    [showToast],
  );

  const handleRemoveSkuFromMonth = useCallback(
    async (nmId: number) => {
      if (!workspaceId) return;

      const monthNum = filters.month ?? new Date().getMonth() + 1;
      const year = filters.year ?? new Date().getFullYear();

      try {
        await removeSkusFromMonth(workspaceId, monthNum, year, [nmId]);
        setFilters((prev) => ({
          ...prev,
          nmId: prev.nmId?.filter((id) => Number(id) !== nmId) ?? [],
        }));

        if (!USE_MONTHLY_PLANNING_MOCK) {
          removePlannedSkusFromCache(queryClient, {
            workspaceId,
            month: monthNum,
            year,
            removedNmIds: [nmId],
          });
        }
      } catch (err) {
        const message =
          err instanceof ApiError
            ? err.message
            : 'Не удалось удалить товар из плана. Попробуйте ещё раз.';

        showToast(message, ToastType.Error);
        throw err;
      }
    },
    [workspaceId, filters.month, filters.year, queryClient, showToast],
  );

  const handleAddSkuModalOpenChange = useCallback(
    (open: boolean) => {
      if (open) {
        addSkuResetAll();
        setAddSkuAppliedFiltersData(undefined);
      }

      setIsAddSkuModalOpen(open);
    },
    [addSkuResetAll],
  );

  const handleAddSkuApply = useCallback(
    async (ctx: FilterPopoverRenderContext) => {
      addSkuPersist();
      const selectedNmIds = addSkuGetSelectedNmIds()
        .map((s) => Number(s))
        .filter((n) => Number.isFinite(n));

      if (plannedNmIds.some((id) => !selectedNmIds.includes(id))) {
        setAddSkuRemoveConfirm({ ctx, selectedNmIds });

        return;
      }

      try {
        await handleApplySkuSelection(selectedNmIds);
      } catch (err) {
        showAddSkuApplyError(err);

        return;
      }

      ctx.close();
    },
    [
      addSkuPersist,
      addSkuGetSelectedNmIds,
      handleApplySkuSelection,
      plannedNmIds,
      showAddSkuApplyError,
    ],
  );

  const handleCancelAddSkuRemoveConfirm = useCallback(() => {
    if (isAddSkuRemoveConfirmLoading) return;

    setAddSkuRemoveConfirm(null);
  }, [isAddSkuRemoveConfirmLoading]);

  const handleConfirmAddSkuRemove = useCallback(async () => {
    if (!addSkuRemoveConfirm) return;

    const { ctx, selectedNmIds } = addSkuRemoveConfirm;

    setIsAddSkuRemoveConfirmLoading(true);

    try {
      await handleApplySkuSelection(selectedNmIds);
      setAddSkuRemoveConfirm(null);
      ctx.close();
    } catch (err) {
      showAddSkuApplyError(err);
    } finally {
      setIsAddSkuRemoveConfirmLoading(false);
    }
  }, [addSkuRemoveConfirm, handleApplySkuSelection, showAddSkuApplyError]);

  const handleAddSkuRemoveConfirmOpenChange = useCallback(
    (open: boolean) => {
      if (!open) handleCancelAddSkuRemoveConfirm();
    },
    [handleCancelAddSkuRemoveConfirm],
  );

  const handleAddSkuReset = useCallback(
    (ctx: FilterPopoverRenderContext) => {
      addSkuResetAll();
      setAddSkuAppliedFiltersData(undefined);
      ctx.close();
    },
    [addSkuResetAll],
  );

  const deferredFilters = useDeferredValue(filters);

  const filteredData = useMemo(
    () => localData.filter((row) => filterRow(row, deferredFilters)),
    [localData, deferredFilters],
  );

  const tableData = useMemo(
    () => composeRowsByBlocks(PLANNING_ROW_BLOCKS, filteredData),
    [filteredData],
  );

  const { columnVisibilityWithSections } = useMonthPlanningTableVisibility({
    year: planningYear,
    month: planningMonth,
    sectionConfigs,
    expandedSections,
    columnVisibility,
  });

  const handleExpandedSectionsChange = (nextExpandedSections: Record<string, boolean>) => {
    const wasFactDataExpanded = expandedSections[FACT_DATA_SECTION_ID] ?? true;
    const isFactDataExpanded = nextExpandedSections[FACT_DATA_SECTION_ID] ?? true;

    setExpandedSections(nextExpandedSections);

    if (!wasFactDataExpanded && isFactDataExpanded) {
      scrollSectionToggleIntoView({
        scrollContainer: scrollContainerRef.current,
        sectionId: FACT_DATA_SECTION_ID,
      });
    }
  };

  const columns = useMemo(
    () =>
      composeColumnsWithSectionBars(
        PLANNING_TABLE_BLOCKS,
        {
          expandedSections,
          onExpandedSectionsChange: handleExpandedSectionsChange,
        },
        { stickyBodyLabelTopPx: 90 },
      ),
    [expandedSections],
  );

  const onColumnVisibilityChange = useCallback(
    (updaterOrValue: VisibilityState | ((prev: VisibilityState) => VisibilityState)) => {
      setColumnVisibility((prev) => {
        const fullState = getColumnVisibilityFromExpandedSections(
          sectionConfigs,
          expandedSections,
          prev,
        );

        return typeof updaterOrValue === 'function'
          ? (updaterOrValue as (prev: VisibilityState) => VisibilityState)(fullState)
          : updaterOrValue;
      });
    },
    [sectionConfigs, expandedSections],
  );

  const table = useReactTable({
    data: tableData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    state: { columnVisibility: columnVisibilityWithSections, sorting },
    onColumnVisibilityChange,
    onSortingChange: handleSortingChange,
    meta: { totals },
    defaultColumn: TABLE_DEFAULT_COLUMN,
    initialState: {
      columnPinning: { left: [...PINNED_COLUMNS] },
    },
  });

  if (!isAuth) {
    return null;
  }

  if (!workspaceId) {
    return <InvalidWorkspaceId title="Планирование месяц" />;
  }

  return (
    <LayoutTablePage>
      <LayoutTablePage.Header>Планирование месяц</LayoutTablePage.Header>
      <LayoutTablePage.Content>
        <TableDataProvider
          updateRowData={updateRowData}
          enqueuePlanningMutation={enqueuePlanningMutation}
          onUpsertAndRefetch={handleUpsertAndRefetch}
          onRemoveSkuFromMonth={handleRemoveSkuFromMonth}
          allProducts={monthlyPlanningData}
          setFilters={setFilters}
          filters={filters}
        >
          <MonthlyPlanningHeader
            table={table}
            filters={filters}
            setFilters={setFilters}
            filterProps={filterProps}
            onFilterApply={handleFilterApply}
            onFilterReset={handleFilterReset}
            addSkuFilterProps={addSkuFilterProps}
            isAddSkuModalOpen={isAddSkuModalOpen}
            onAddSkuModalOpenChange={handleAddSkuModalOpenChange}
            onAddSkuApply={handleAddSkuApply}
            onAddSkuReset={handleAddSkuReset}
            addSkuRemoveConfirmPopover={{
              open: addSkuRemoveConfirm !== null,
              onOpenChange: handleAddSkuRemoveConfirmOpenChange,
              onClose: handleCancelAddSkuRemoveConfirm,
              onConfirm: handleConfirmAddSkuRemove,
              isLoading: isAddSkuRemoveConfirmLoading,
            }}
            isProductFilterEnabled={plannedNmIds.length > 0}
          />
          {!isLoading && monthlyPlanningData.length === 0 ? (
            <div className="flex flex-1">
              <TableStartScreen
                message="В этом месяце пока нет добавленных SKU"
                buttonLabel="Добавить SKU"
                onButtonClick={() => handleAddSkuModalOpenChange(true)}
                className="static! flex-1"
              />
            </div>
          ) : (
            <div className="overflow-hidden flex-1 flex flex-col">
              <MonthlyPlanningTable
                table={table}
                className="flex-1"
                isLoading={isLoading}
                hasMore={hasMore}
                isLoadingMore={isLoadingMore}
                onLoadMore={loadMore}
                scrollContainerRef={scrollContainerRef}
              />
            </div>
          )}
        </TableDataProvider>
      </LayoutTablePage.Content>
    </LayoutTablePage>
  );
}
