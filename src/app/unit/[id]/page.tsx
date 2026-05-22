'use client';

import { getUnitData } from '@/api';
import { unitExportColumns } from '@/app/unit/table-configs/exportConfig';
import { BaseTableProvider } from '@/components/baseTable/BaseTableContext';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { ToastType } from '@/contexts/ToastContext/types';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import {
  ActiveSkuSaveBar,
  CabinetLimitsButton,
  SkuTotalSummary,
  useActiveSku,
} from '@/features/active-sku';
import { useFeatureFlag } from '@/features/feature-flags';
import { useFilterController } from '@/features/filter-controller';
import { TableContext, useUnitCalcSignal } from '@/features/unit/expense-accounting';
import { barcodesHistory } from '@/features/unit/expense-accounting-export/api/barcodes-history.api';
import { useAuthRedirect } from '@/hooks/useAuthRedirect';
import FilterIcon from '@/icons/FilterIcon';
import { exportToExcel } from '@/shared/lib/file-export/exportToExcel';
import { Button } from '@/shared/ui/button';
import { FilterPopoverContent, FilterPopoverTrigger } from '@/shared/ui/filter-popover';
import type { FilterPopoverRenderContext } from '@/shared/ui/filter-popover/FilterPopoverTrigger';
import { ExportButton } from '@/shared/ui/import-export/ExportButton';
import { ImportButton } from '@/shared/ui/import-export/ImportButton';
import { ImportErrorsModal } from '@/shared/ui/import-export/ImportErrorsModal';
import LayoutTablePage from '@/shared/ui/layouts/LayoutTablePage';
import ConfirmDeleteModal from '@/shared/ui/modal/ConfirmDeleteModal';
import Spinner from '@/shared/ui/spinner/Spinner';
import { FileImportModal } from '@/widgets/file-import';
import {
  ColumnVisibilitySettings,
  useTableColumnsVisibility,
} from '@/widgets/table/column-visibility';
import { useSingleSorting } from '@/widgets/table/sorting';
import {
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type VisibilityState,
} from '@tanstack/react-table';
import { notFound, useParams } from 'next/navigation';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import columnDefs from './columns';
import { normalizeUnitColumnVisibility } from './columns/utils';
import type { frontFilters, UnitRow } from './model';
import { UnitDataContext } from './model/dataContext';
import { useUnitTableData } from './model/tableHooks';
import { usePendingImportRefresh } from './model/usePendingImportRefresh';
import { useUnitCalcWatch } from './model/useUnitCalcWatch';
import { useUnitDelete } from './model/useUnitDelete';
import { useUnitFilterSources } from './model/useUnitFilterSources';
import { useUnitImport } from './model/useUnitImport';
import { CalcErrorsModal } from './ui/CalcErrorsModal';
import { ActiveSkuPickerButton } from './ui/ActiveSkuPickerButton';
import ExpenseAccountingStatusBadge from './ui/ExpenseAccountingStatusBadge/ExpenseAccountingStatusBadge';
import UnitTable from './ui/UnitTable';

const initialFilters: frontFilters = {
  nmId: [],
  vendorCode: '',
  brand: '',
  subjectName: '',
  tags: '',
  gluing: '',
  cabinet: '',
  abc: '',
};

const excelTemplateUrl = process.env.NEXT_PUBLIC_EXAMPLE_UNIT_IMPORT_EXPORT_FILE;
const googleTemplateUrl = process.env.NEXT_PUBLIC_EXAMPLE_UNIT_IMPORT_EXPORT_URL;

export default function UnitMain() {
  const params = useParams();
  const rawId = params?.id;
  const idSegment = Array.isArray(rawId) ? rawId[0] : rawId;
  const parsedWorkspaceId = Number(idSegment);
  const isValidWorkspaceId =
    idSegment !== undefined &&
    idSegment !== '' &&
    Number.isFinite(parsedWorkspaceId) &&
    parsedWorkspaceId > 0;
  const id = isValidWorkspaceId ? parsedWorkspaceId : 0;

  const { isAuth, isLoading } = useAuthRedirect();
  const { workspace } = useWorkspace();
  const isActiveSkuEnabled = useFeatureFlag('FEAT_UNIT_ACTIVE_SKU');
  const [selectedCabinetSid, setSelectedCabinetSid] = useState<string>('');

  const { showToast } = useToast();

  const [revalidationFlag, setRevalidationFlag] = React.useState(false);
  const [filterFieldsRevalidationFlag, setFilterFieldsRevalidationFlag] = React.useState(false);
  const revalidateTable = useCallback(() => {
    setRevalidationFlag((r) => !r);
  }, []);
  const handleTagsChange = React.useCallback(() => {
    setRevalidationFlag((r) => !r);
    setFilterFieldsRevalidationFlag((f) => !f);
  }, []);

  const tableRef = useRef<HTMLDivElement | null>(null);

  const [appliedFilters, setAppliedFilters] = useState<frontFilters>(initialFilters);

  const {
    filtersData,
    appliedFiltersData,
    onCategoryFiltersChange: handleCategoryFiltersChange,
  } = useUnitFilterSources({ workspace, revalidationFlag: filterFieldsRevalidationFlag });

  const filterFields = useMemo(
    () => ({
      nmId: filtersData?.find((s) => s.type === 'nmId')?.values ?? [],
      vendorCode: filtersData?.find((s) => s.type === 'vendorCode')?.values ?? [],
      brand: filtersData?.find((s) => s.type === 'brand')?.values ?? [],
      subjectName: filtersData?.find((s) => s.type === 'subjectName')?.values ?? [],
      tags: filtersData?.find((s) => s.type === 'tags')?.values ?? [],
      gluing: filtersData?.find((s) => s.type === 'gluing')?.values ?? [],
      cabinet: filtersData?.find((s) => s.type === 'cabinet')?.values ?? [],
      abc: filtersData?.find((s) => s.type === 'abc')?.values ?? [],
    }),
    [filtersData],
  );

  const {
    filterProps,
    reset: resetFilters,
    persist: persistFilters,
    getSelectedNmIds,
  } = useFilterController({
    filterSources: filtersData,
    skuFilterSources: appliedFiltersData ?? filtersData,
    onCategoryFiltersChange: handleCategoryFiltersChange,
    persistKey: workspace ? `filter:unit:${workspace.id}` : undefined,
    onRestoredNmIds: (nmIds) => {
      if (nmIds.length > 0) setAppliedFilters((prev) => ({ ...prev, nmId: nmIds }));
    },
  });

  const handleApply = () => {
    persistFilters();
    const nmIds = getSelectedNmIds();

    const resolved: Record<string, string> = {};
    const resolveCategory = (label: string, valueTitle: string) => {
      const source = (filtersData ?? []).find((f) => f.label === label);

      if (!source) return;

      const v = source.values.find((val) => val.title === valueTitle);

      if (v) resolved[source.type] = String(v.value);
    };

    if (filterProps.filterCategory && filterProps.filterValue) {
      resolveCategory(filterProps.filterCategory, filterProps.filterValue);
    }

    if (filterProps.extraCategory && filterProps.extraValue) {
      resolveCategory(filterProps.extraCategory, filterProps.extraValue);
    }

    setAppliedFilters({
      nmId: nmIds,
      vendorCode: resolved.vendorCode ?? '',
      brand: resolved.brand ?? '',
      subjectName: resolved.subjectName ?? '',
      tags: resolved.tags ?? '',
      gluing: resolved.gluing ?? '',
      cabinet: resolved.cabinet ?? '',
      abc: resolved.abc ?? '',
    });
  };

  const handleApplyAndClose = (close: FilterPopoverRenderContext['close']) => {
    handleApply();
    close();
  };

  const renderFilterContent = (ctx: FilterPopoverRenderContext) => (
    <FilterPopoverContent
      {...filterProps}
      onApply={() => handleApplyAndClose(ctx.close)}
      onReset={resetFilters}
    />
  );

  const [sorting, handleSortingChange] = useSingleSorting({ id: 'nmId', desc: false });

  const sortFieldMap: Record<string, string> = { title: 'nmId' };
  const apiSortField = sortFieldMap[sorting[0].id] ?? sorting[0].id;
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const {
    unitData,
    totalData,
    updateRow,
    patchRow,
    isLoadingUnit,
    hasMore,
    isLoadingMore,
    enrichPageData,
  } = useUnitTableData(
    revalidationFlag,
    appliedFilters,
    apiSortField,
    sorting[0].desc,
    selectedCabinetSid,
    scrollContainerRef,
  );
  const {
    cabinets: cabinetLimits,
    summary: activeSkuSummary,
    isLoadingSummary: isActiveSkuSummaryLoading,
    dirtyCount: activeSkuDirtyCount,
    toggleActiveSkuRow: handleToggleActiveSkuRow,
    cancelActiveSkuChanges: handleCancelActiveSkuChanges,
    saveActiveSkuChanges: handleSaveActiveSkuChanges,
    saveActiveSkuItems: handleSaveActiveSkuItems,
  } = useActiveSku({ workspaceId: workspace?.id, patchRow, enabled: isActiveSkuEnabled });

  const { statuses, errors: calcSignalErrors } = useUnitCalcSignal(id && !isNaN(id) ? [id] : []);

  const isMountedRef = useRef(true);

  useEffect(
    () => () => {
      isMountedRef.current = false;
    },
    [],
  );

  const refetchRow = useCallback(
    async (nmId: number) => {
      if (!id) return;

      try {
        const res = await getUnitData(id, [], 1, 1, {
          ...initialFilters,
          nmId: [String(nmId)],
        });

        if (!isMountedRef.current) return;

        const updatedRow = res.data[0];

        if (updatedRow) {
          patchRow(nmId, updatedRow as unknown as Record<string, unknown>);
        }
      } catch (error) {
        console.warn('[UnitMain] Failed to refetch row after import recalculation:', error);
      }
    },
    [id, patchRow],
  );

  const { calcErrors, isCalcErrorsOpen, setIsCalcErrorsOpen } = useUnitCalcWatch({
    statuses,
    calcSignalErrors,
    patchRow,
  });

  const { registerImportedRows } = usePendingImportRefresh({
    statuses,
    workspaceId: id,
    refetchRow,
  });

  const handleImportSuccess = useCallback(
    (rows: UnitRow[]) => {
      registerImportedRows(rows);
      revalidateTable();
    },
    [registerImportedRows, revalidateTable],
  );

  const {
    isImportModalOpen,
    setIsImportModalOpen,
    isImporting,
    importErrors,
    isImportErrorsOpen,
    setIsImportErrorsOpen,
    importUnitData,
  } = useUnitImport({ workspaceId: id, onSuccess: handleImportSuccess });

  const {
    selectedItems,
    isDeleteModalOpen,
    setIsDeleteModalOpen,
    isDeleting,
    handleDeleteConfirmed,
  } = useUnitDelete({ workspaceId: id, onSuccess: revalidateTable });

  const tableColumns = useMemo(
    () =>
      isActiveSkuEnabled
        ? columnDefs
        : columnDefs.filter(
            (column) => !('accessorKey' in column) || column.accessorKey !== 'isActive',
          ),
    [isActiveSkuEnabled],
  );

  const normalizeColumnVisibility = useCallback(
    (state: VisibilityState) => normalizeUnitColumnVisibility(tableColumns, state),
    [tableColumns],
  );

  const [columnVisibility, setColumnVisibility] = useTableColumnsVisibility<UnitRow>(
    'unit',
    tableColumns,
    normalizeColumnVisibility,
  );

  const handleExport = async () => {
    const data = await barcodesHistory(id);

    if (!data || !data.length) {
      showToast(`Нет доступных данных для экспорта`, ToastType.Warning);

      return;
    }

    exportToExcel(data, {
      columns: unitExportColumns,
      fileName: 'unit-data.xlsx',
      sheetName: 'Unit',
    });
  };

  const table = useReactTable({
    data: unitData,
    columns: tableColumns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    debugTable: true,
    manualSorting: true,
    defaultColumn: { enableSorting: false },
    state: {
      columnVisibility,
      sorting,
    },
    onSortingChange: handleSortingChange,
    onColumnVisibilityChange: setColumnVisibility,
    initialState: {
      columnPinning: {
        left: isActiveSkuEnabled ? ['isActive', 'title', 'nmId'] : ['title', 'nmId'],
      },
    },
    meta: {
      onTagsChange: handleTagsChange,
    },
  });

  if (!isValidWorkspaceId) {
    notFound();
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (!isAuth) return null;

  return (
    <LayoutTablePage>
      <LayoutTablePage.Header>Unit экономика</LayoutTablePage.Header>

      <FileImportModal<UnitRow>
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImport={(headers, rows) => importUnitData(headers, rows)}
        isImporting={isImporting}
        title="Импорт товаров"
        excelTemplateUrl="/unit_add_new_items_example.xlsx"
        googleTemplateUrl="https://docs.google.com/spreadsheets/d/1kyd3hz5z3x8UtmVyFA8exWsOg9nELGcxkvzrge7Eyns/edit?gid=0#gid=0"
        revalidateTable={revalidateTable}
      />
      <ConfirmDeleteModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDeleteConfirmed}
        isLoading={isDeleting}
        count={selectedItems.length}
      />
      <ImportErrorsModal
        isOpen={isImportErrorsOpen}
        onClose={() => setIsImportErrorsOpen(false)}
        errors={importErrors}
      />
      <CalcErrorsModal
        isOpen={isCalcErrorsOpen}
        onClose={() => setIsCalcErrorsOpen(false)}
        errors={calcErrors}
      />

      <LayoutTablePage.Content>
        <BaseTableProvider
          value={{
            importUnitData,
            selectedCabinetSid,
            setSelectedCabinetSid,
          }}
        >
          <UnitDataContext
            value={{
              unitData,
              filterFields,
              totalData,
              updateRow,
              patchRow,
              toggleActiveSkuRow: handleToggleActiveSkuRow,
            }}
          >
            <TableContext value={{ tableRef }}>
              <div ref={tableRef} className="flex flex-col h-full">
                <div className="py-3 px-4 flex items-center justify-between border-b border-b-gray-600">
                  <div className="flex items-center gap-4">
                    <ColumnVisibilitySettings table={table} />
                    {isActiveSkuEnabled && (
                      <>
                        <ActiveSkuPickerButton
                          workspace={workspace}
                          disabled={activeSkuDirtyCount > 0}
                          onSave={handleSaveActiveSkuItems}
                        />
                        <CabinetLimitsButton cabinets={cabinetLimits} />
                      </>
                    )}
                    <FilterPopoverTrigger
                      placement="bottomLeft"
                      buttonVariant="outline"
                      buttonSize="sm"
                      label="Фильтр"
                      iconLeft={<FilterIcon />}
                      content={renderFilterContent}
                    />
                    <ExpenseAccountingStatusBadge
                      statuses={statuses}
                      errors={calcSignalErrors}
                      isConnected={true}
                      onOpenErrors={() => setIsCalcErrorsOpen(true)}
                    />
                    {importErrors.length > 0 && (
                      <Button
                        size="sm"
                        variant="outline"
                        color="destructive"
                        onClick={() => setIsImportErrorsOpen(true)}
                      >
                        Ошибки импорта ({importErrors.length})
                      </Button>
                    )}
                    {isActiveSkuEnabled && (
                      <SkuTotalSummary
                        totalSkuCount={activeSkuSummary?.workspaceTotal.totalSkuCount}
                        isLoading={isActiveSkuSummaryLoading}
                      />
                    )}
                  </div>
                  <div className="flex gap-4">
                    <ImportButton
                      title="Добавление товара"
                      excelTemplateUrl={excelTemplateUrl}
                      googleTemplateUrl={googleTemplateUrl}
                      onImport={importUnitData}
                    />
                    <ExportButton onExport={handleExport} />
                  </div>
                </div>
                <div className="overflow-hidden flex-1 flex flex-col">
                  <UnitTable
                    table={table}
                    className="flex-1"
                    hasMore={hasMore}
                    isLoading={isLoadingUnit}
                    isLoadingMore={isLoadingMore}
                    onLoadMore={enrichPageData}
                    scrollContainerRef={scrollContainerRef}
                  />
                </div>
                {isActiveSkuEnabled && (
                  <ActiveSkuSaveBar
                    dirtyCount={activeSkuDirtyCount}
                    onSave={handleSaveActiveSkuChanges}
                    onCancel={handleCancelActiveSkuChanges}
                  />
                )}
              </div>
            </TableContext>
          </UnitDataContext>
        </BaseTableProvider>
      </LayoutTablePage.Content>
    </LayoutTablePage>
  );
}
