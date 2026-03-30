'use client';

import { BaseTableProvider } from '@/components/baseTable/BaseTableContext';
import { Button } from '@/shared/ui/button';
import { TableContext, useUnitCalcSignal } from '@/features/unit/expense-accounting';
import { useAuthRedirect } from '@/hooks/useAuthRedirect';
import LayoutTablePage from '@/shared/ui/layouts/LayoutTablePage';
import ConfirmDeleteModal from '@/shared/ui/modal/ConfirmDeleteModal';
import Spinner from '@/shared/ui/spinner/Spinner';
import { FileImportModal } from '@/widgets/file-import';
import {
  ColumnVisibilitySettings,
  useTableColumnsVisibility,
} from '@/widgets/table/column-visibility';
import { useTableFilters } from '@/widgets/table/filters';
import { useSingleSorting } from '@/widgets/table/sorting';
import {
  ColumnDef,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { useParams } from 'next/navigation';
import React, { useCallback, useRef, useState } from 'react';
import columnDefs from './columns';
import type { frontFilters, UnitRow } from './model';
import { useUnitTableData } from './model/tableHooks';
import { useUnitCalcWatch } from './model/useUnitCalcWatch';
import { useUnitDelete } from './model/useUnitDelete';
import { useUnitImport } from './model/useUnitImport';
import { UnitFilterSettings } from './ui/filters/UnitFilterSettings';
import { useSkuItems } from './model/useSkuItems';
import { ExportButton } from '@/shared/ui/import-export/ExportButton';
import { ImportButton } from '@/shared/ui/import-export/ImportButton';
import UnitTable from './ui/UnitTable';
import ExpenseAccountingStatusBadge from './ui/ExpenseAccountingStatusBadge/ExpenseAccountingStatusBadge';
import { UnitDataContext } from './model/dataContext';
import { ImportErrorsModal } from '@/shared/ui/import-export/ImportErrorsModal';
import { CalcErrorsModal } from './ui/CalcErrorsModal';
import { useExpenseAccountingHistory } from '@/features/unit/expense-accounting-export';
import { exportToExcel } from '@/shared/lib/file-export/exportToExcel';
import { unitExportColumns } from '@/app/unit/table-configs/exportConfig';

const initialFilters: frontFilters = {
  nmId: [],
  vendorCode: '',
  brand: '',
  subjectName: '',
  tags: '',
  gluing: '',
};

const excelTemplateUrl = process.env.NEXT_PUBLIC_EXAMPLE_UNIT_IMPORT_EXPORT_FILE;
const googleTemplateUrl = process.env.NEXT_PUBLIC_EXAMPLE_UNIT_IMPORT_EXPORT_URL;

export default function UnitMain() {
  const params = useParams();
  const id = Number(params?.id);
  const { isAuth, isLoading } = useAuthRedirect();
  const [selectedCabinetSid, setSelectedCabinetSid] = useState<string>('');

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

  const [filters, setFilters, updateFilter, resetFilters] = useTableFilters<frontFilters>({
    nmId: [] as string[],
    vendorCode: '',
    brand: '',
    subjectName: '',
    tags: '',
    gluing: '',
  });

  const handleFiltersLoaded = useCallback(() => {
    setFilters(initialFilters);
  }, [setFilters]);

  const [sorting, handleSortingChange] = useSingleSorting({ id: 'nmId', desc: false });

  const sortFieldMap: Record<string, string> = { title: 'nmId' };
  const apiSortField = sortFieldMap[sorting[0].id] ?? sorting[0].id;
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const {
    unitData,
    filterFields,
    totalData,
    updateRow,
    patchRow,
    isLoadingUnit,
    isLoadingFilters,
    hasMore,
    isLoadingMore,
    enrichPageData,
  } = useUnitTableData(
    revalidationFlag,
    filters,
    apiSortField,
    sorting[0].desc,
    handleFiltersLoaded,
    selectedCabinetSid,
    filterFieldsRevalidationFlag,
    scrollContainerRef,
  );

  const skuItems = useSkuItems(filterFields, unitData);

  const { statuses, errors: calcSignalErrors } = useUnitCalcSignal(id && !isNaN(id) ? [id] : []);

  const { calcErrors, isCalcErrorsOpen, setIsCalcErrorsOpen } = useUnitCalcWatch({
    statuses,
    calcSignalErrors,
    patchRow,
  });

  const {
    isImportModalOpen,
    setIsImportModalOpen,
    isImporting,
    importErrors,
    isImportErrorsOpen,
    setIsImportErrorsOpen,
    importUnitData,
  } = useUnitImport({ workspaceId: id, onSuccess: revalidateTable });

  const {
    selectedItems,
    isDeleteModalOpen,
    setIsDeleteModalOpen,
    isDeleting,
    handleDeleteConfirmed,
  } = useUnitDelete({ workspaceId: id, onSuccess: revalidateTable });

  const [columnVisibility, setColumnVisibility] = useTableColumnsVisibility<UnitRow>(
    'unit',
    columnDefs as ColumnDef<UnitRow>[],
  );

  const { data } = useExpenseAccountingHistory(id);

  const isExportDisabled = !data || data.length === 0;

  const handleExport = () => {
    if (isExportDisabled) {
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
    columns: columnDefs,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    debugTable: true,
    manualSorting: true,
    defaultColumn: { enableSorting: false },
    state: {
      columnVisibility: columnVisibility,
      sorting: sorting,
    },
    onSortingChange: handleSortingChange,
    initialState: {
      columnPinning: {
        left: ['title', 'nmId'],
      },
    },
    onColumnVisibilityChange: setColumnVisibility,
    meta: {
      onTagsChange: handleTagsChange,
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (!isAuth) return null;

  if (!id) return null;

  return (
    <LayoutTablePage>
      <div className="py-[23px] px-4 h-full flex flex-col">
        <h1 className={'pageHeader'}>Unit экономика</h1>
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
        <div className="flex-1 h-full flex flex-col">
          <BaseTableProvider
            value={{
              importUnitData,
              selectedCabinetSid,
              setSelectedCabinetSid,
            }}
          >
            <UnitDataContext value={{ unitData, filterFields, totalData, updateRow, patchRow }}>
              <TableContext value={{ tableRef }}>
                <div
                  ref={tableRef}
                  className="relative mt-1.25 border border-gray-600 rounded-[9px] h-full overflow-hidden flex flex-col"
                >
                  <div className="py-3 px-4 flex justify-between border-b border-b-gray-600">
                    <div className="flex gap-4">
                      <ColumnVisibilitySettings table={table} />
                      <UnitFilterSettings
                        filters={filters}
                        filterFields={filterFields}
                        isLoading={isLoadingFilters}
                        skuItems={skuItems}
                        onUpdateFilter={updateFilter}
                        onResetFilters={resetFilters}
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
                    </div>
                    <div className="flex gap-4">
                      <ImportButton
                        title="Добавление товара"
                        excelTemplateUrl={excelTemplateUrl}
                        googleTemplateUrl={googleTemplateUrl}
                        onImport={importUnitData}
                      />
                      <ExportButton onExport={handleExport} disabled={isExportDisabled} />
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
                </div>
              </TableContext>
            </UnitDataContext>
          </BaseTableProvider>
        </div>
      </div>
    </LayoutTablePage>
  );
}
