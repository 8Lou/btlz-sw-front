'use client';

import { deleteUnitData } from '@/api/api';
import { BaseTableProvider } from '@/components/baseTable/BaseTableContext';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { ToastType } from '@/contexts/ToastContext/types';
import { TableContext } from '@/features/unit/expense-accounting';
import { importUnitData as apiImportUnitData } from '@/features/unit/import';
import { useAuthRedirect } from '@/hooks/useAuthRedirect';
import LayoutTablePage from '@/shared/ui/layouts/LayoutTablePage';
import ConfirmDeleteModal from '@/shared/ui/modal/ConfirmDeleteModal';
import Spinner from '@/shared/ui/spinner/Spinner';
import { normalizeRows } from '@/utils/normalizeRows';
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
import React, { useEffect, useRef, useState } from 'react';
import columnDefs from './columns';
import type { frontFilters, UnitRow } from './model';
import { UseUnitTableData } from './model/tableHooks';
import { UnitFilterSettings } from './ui/filters/UnitFilterSettings';
import UnitExportButton from './ui/import-export/UnitExportButton';
import { UnitImportButton } from './ui/import-export/UnitImportButton';
import UnitTable from './ui/UnitTable';
import ExpenseAccountingStatusBadge from './ui/ExpenseAccountingStatusBadge/ExpenseAccountingStatusBadge';
import { UnitDataContext } from './model/dataContext';

export default function UnitMain() {
  const params = useParams();
  const { showToast } = useToast();
  const id = Number(params?.id);
  const isFetchingRef = useRef(false);
  const { isAuth, isLoading } = useAuthRedirect();
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [selectedCabinetSid, setSelectedCabinetSid] = useState<string>('');
  const [isImporting, setIsImporting] = useState(false);
  const fetchTableDataRef = useRef<(() => void) | null>(null);
  const [selectedItems, setSelectedItems] = useState<UnitRow[]>([]);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [isInitializing, setIsInitializing] = useState(false);
  const hasInitializedRef = useRef(false);
  const [revalidationFlag, setRevalidationFlag] = React.useState(false);
  const [filterFieldsRevalidationFlag, setFilterFieldsRevalidationFlag] = React.useState(false);
  const revalidateTable = () => {
    setRevalidationFlag(!revalidationFlag);
  };
  const handleTagsChange = React.useCallback(() => {
    setRevalidationFlag((r) => !r);
    setFilterFieldsRevalidationFlag((f) => !f);
  }, []);

  const tableRef = useRef<HTMLDivElement | null>(null);

  const [filters, , updateFilter, resetFilters] = useTableFilters<frontFilters>({
    nmId: [] as string[],
    vendorCode: '',
    brand: '',
    subjectName: '',
    tags: '',
    gluing: '',
  });

  const fetchAllData = React.useCallback(async () => {
    if (!id || isNaN(id)) {
      return;
    }

    if (isFetchingRef.current) {
      return;
    }
  }, [id]);

  useEffect(() => {
    if (hasInitializedRef.current && selectedCabinetSid && id) {
      fetchAllData();
    }
  }, [fetchAllData, filters, selectedCabinetSid, id]);

  useEffect(() => {
    if (isInitializing && selectedCabinetSid && id) {
      fetchAllData();
      setIsInitializing(false);
    }
  }, [fetchAllData, isInitializing, selectedCabinetSid, id]);

  useEffect(() => {
    fetchTableDataRef.current = fetchAllData;
  }, [fetchAllData]);

  const [sorting, handleSortingChange] = useSingleSorting({ id: 'nmId', desc: false });

  const { unitData, filterFields, totalData, updateRow } = UseUnitTableData(
    revalidationFlag,
    filters,
    sorting[0].id,
    sorting[0].desc,
    selectedCabinetSid,
    filterFieldsRevalidationFlag,
  );

  const [columnVisibility, setColumnVisibility] = useTableColumnsVisibility<UnitRow>(
    'unit',
    columnDefs as ColumnDef<UnitRow>[],
  );

  const table = useReactTable({
    data: unitData,
    columns: columnDefs,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    debugTable: true,
    manualSorting: true,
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

  const importUnitData = async (headers: string[], rows: UnitRow[]) => {
    setIsImporting(true);
    try {
      const normalizedRows = normalizeRows(rows);
      const response = await apiImportUnitData({
        workspaceId: id,
        headers,
        rows: normalizedRows as unknown as Record<string, string | number | null>[],
      });
      showToast(response.message || 'Данные успешно импортированы', ToastType.Access);
      setIsImportModalOpen(false);
      fetchAllData();
    } catch (e: unknown) {
      setIsImporting(false);
      throw e;
    }
  };

  const normalizeWorkspaceId = (value: number, fallback: number): number => {
    if (typeof value === 'number') return value;
    if (typeof value === 'string') {
      const parsed = Number(value);
      return isNaN(parsed) ? fallback : parsed;
    }
    return fallback;
  };

  const createDeleteItem = (item: UnitRow) => ({
    workspaceId: normalizeWorkspaceId(item.workspaceId, id),
    sid: String(item.sid ?? ''),
    date: String(item.date ?? ''),
    nmId: String(item.nmId ?? ''),
  });

  const handleDeleteConfirmed = async () => {
    setIsDeleting(true);
    try {
      const body =
        selectedItems.length === 1
          ? createDeleteItem(selectedItems[0])
          : { items: selectedItems.map(createDeleteItem) };
      await deleteUnitData(body);
      showToast('Удаление успешно', ToastType.Access);
      setIsDeleteModalOpen(false);
      setSelectedItems([]);
      fetchAllData();
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Ошибка удаления', ToastType.Error);
    } finally {
      setIsDeleting(false);
    }
  };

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
        <div className="flex-1 h-full flex flex-col">
          <BaseTableProvider
            value={{
              importUnitData,
              selectedCabinetSid,
              setSelectedCabinetSid,
            }}
          >
            <UnitDataContext value={{ unitData, filterFields, totalData, updateRow }}>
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
                        allDataLength={totalData}
                        curDataLength={unitData.length}
                        onUpdateFilter={updateFilter}
                        onResetFilters={resetFilters}
                      />
                      <ExpenseAccountingStatusBadge />
                  </div>
                    <div className="flex gap-4">
                      <UnitImportButton />
                      <UnitExportButton data={unitData} />
                    </div>
                  </div>
                  <div className="overflow-hidden flex-1 flex flex-col">
                    <UnitTable table={table} className="flex-1" />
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
