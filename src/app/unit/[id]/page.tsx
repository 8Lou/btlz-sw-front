//TODO need decomposite
'use client';

import { importUnitData as apiImportUnitData, deleteUnitData, getTags, WbTag } from '@/api/api';
import { columns as newColumns } from '@/app/unit/components/columns';
import { defaultItemsLength, UseUnitTableData } from '@/app/unit/components/tableHooks';
import BaseTable from '@/components/baseTable/BaseTable';
import { BaseTableProvider } from '@/components/baseTable/BaseTableContext';
import { useTable } from '@/components/baseTable/hooks';
import { Row, Column, JsonValue } from '@/components/baseTable/types';
import { ImportDataModal } from '@/components/ImportDataModal';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { ToastType } from '@/contexts/ToastContext/types';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import { useAuthRedirect } from '@/hooks/useAuthRedirect';
import LayoutTablePage from '@/shared/ui/layouts/LayoutTablePage';
import ConfirmDeleteModal from '@/shared/ui/modal/ConfirmDeleteModal';
import Spinner from '@/shared/ui/spinner/Spinner';
import { normalizeRows } from '@/utils/normalizeRows';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import React, { useEffect, useRef, useState } from 'react';
import { TableContext } from '@/features/unit/expense-accounting';
import styles from './styles.module.scss';

export default function UnitMain() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  const id = Number(params?.id);
  const isFetchingRef = useRef(false);
  const [nmIdCount, setNmIdCount] = useState(defaultItemsLength);
  const { isAuth, isLoading } = useAuthRedirect();
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [selectedCabinetSid, setSelectedCabinetSid] = useState<string>('');
  const [isImporting, setIsImporting] = useState(false);
  const fetchTableDataRef = useRef<(() => void) | null>(null);
  const [selectedItems, setSelectedItems] = useState<Row[]>([]);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [filters, setFilters] = useState<{
    nmId?: number;
    brand?: string;
    subjectName?: string;
    vendorCode?: string;
    tags?: string;
    sebesRub?: boolean;
    fulfillment?: boolean;
    itemsWithoutData?: boolean;
  }>({});

  const [isInitializing, setIsInitializing] = useState(false);
  const hasInitializedRef = useRef(false);
  const [revalidationFlag, setRevalidationFlag] = React.useState(false);
  const revalidateTable = () => {
    setRevalidationFlag(!revalidationFlag);
  };

  const tableRef = useRef<HTMLDivElement | null>(null);

  const { workspace } = useWorkspace();

  const [allTags, setAllTags] = useState<WbTag[]>([]);
  const [revalidateTagsFlag, setRevalidateTags] = useState(false);
  const revalidateTags = () => {
    setRevalidateTags(!revalidateTagsFlag);
  };

  useEffect(() => {
    if (workspace) {
      getTags(workspace.id).then((res) => {
        setAllTags(res);
      });
    }
  }, [workspace, revalidateTagsFlag]);

  const getFiltersFromParams = React.useCallback(() => {
    const filters = {
      nmId: searchParams.get('nmId') ? Number(searchParams.get('nmId')) : undefined,
      brand: searchParams.get('brand') || undefined,
      subjectName: searchParams.get('subjectName') || undefined,
      vendorCode: searchParams.get('vendorCode') || undefined,
      tags: searchParams.get('tags') || undefined,
      sebesRub:
        searchParams.get('sebesRub') === 'true'
          ? true
          : searchParams.get('sebesRub') === 'false'
            ? false
            : undefined,
      fulfillment:
        searchParams.get('fulfillment') === 'true'
          ? true
          : searchParams.get('fulfillment') === 'false'
            ? false
            : undefined,
      itemsWithoutData:
        searchParams.get('itemsWithoutData') === 'true'
          ? true
          : searchParams.get('itemsWithoutData') === 'false'
            ? false
            : undefined,
    };

    return filters;
  }, [searchParams]);

  const getItemsPerPageFromParams = React.useCallback(() => {
    const itemsPerPage = searchParams.get('itemsPerPage');
    return itemsPerPage ? Number(itemsPerPage) : defaultItemsLength;
  }, [searchParams]);

  const fetchAllData = React.useCallback(async () => {
    if (!id || isNaN(id)) {
      return;
    }

    if (isFetchingRef.current) {
      return;
    }
  }, [id, router, nmIdCount, filters, showToast]);

  useEffect(() => {
    const filtersFromParams = getFiltersFromParams();
    const itemsPerPageFromURL = getItemsPerPageFromParams();
    const hasFiltersInURL = Object.values(filtersFromParams).some(
      (value) => value !== undefined && value !== '',
    );

    if (!hasInitializedRef.current) {
      setNmIdCount(itemsPerPageFromURL);

      if (hasFiltersInURL) {
        setIsInitializing(true);
        setFilters(filtersFromParams);
      } else {
        setFilters(filtersFromParams);
      }
      hasInitializedRef.current = true;
    } else {
      setFilters(filtersFromParams);
    }
  }, [searchParams, getFiltersFromParams, getItemsPerPageFromParams, selectedCabinetSid]);

  useEffect(() => {
    if (hasInitializedRef.current && selectedCabinetSid && id) {
      fetchAllData();
    }
  }, [filters, nmIdCount, selectedCabinetSid, id]);

  useEffect(() => {
    if (isInitializing && selectedCabinetSid && id) {
      fetchAllData();
      setIsInitializing(false);
    }
  }, [isInitializing, selectedCabinetSid, id]);

  useEffect(() => {
    fetchTableDataRef.current = fetchAllData;
  }, [fetchAllData]);

  const {
    updateSort,
    setCurFilters,
    currentColumns,
    setCurrentColumns,
    fixedColumns,
    scrollableColumns,
    allWidth,
    groups,
    curFilters,
    curSortValue,
    curSort,
  } = useTable(newColumns);

  const { unitData, setUnitData, enrichPageData, filterFields, totalData } = UseUnitTableData(
    revalidationFlag,
    curFilters,
    curSortValue,
    curSort,
    selectedCabinetSid,
  );

  const importUnitData = async (headers: string[], rows: Row[]) => {
    if (!selectedCabinetSid || !id || isNaN(id)) {
      showToast('Выберите кабинет', ToastType.Error);
      return;
    }
    const date = new Date().toISOString().slice(0, 10);
    setIsImporting(true);
    try {
      const normalizedRows = normalizeRows(rows);
      const response = await apiImportUnitData<{ message: string }>(
        id,
        selectedCabinetSid,
        date,
        headers,
        normalizedRows,
      );
      showToast(response.message, ToastType.Access);
      setIsImportModalOpen(false);
      fetchAllData();
    } catch (e: unknown) {
      showToast(e instanceof Error ? e.message : 'Ошибка импорта', ToastType.Error);
    } finally {
      setIsImporting(false);
    }
  };

  const normalizeWorkspaceId = (value: JsonValue, fallback: number): number => {
    if (typeof value === 'number') return value;
    if (typeof value === 'string') {
      const parsed = Number(value);
      return isNaN(parsed) ? fallback : parsed;
    }
    return fallback;
  };

  const createDeleteItem = (item: Row) => ({
    workspaceId: normalizeWorkspaceId(item.workspaceId, id),
    sid: String(item.sid ?? ''),
    date: String(item.date ?? ''),
    nmId: String(item.nm_id ?? item.nmId ?? ''),
  });

  const handleDeleteConfirmed = async () => {
    setIsDeleting(true);
    try {
      const body = selectedItems.length === 1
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

  //TODO move to a separate config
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
      <div className={styles.unitPage}>
        <h1 className={'pageHeader'}>Unit экономика</h1>
        <ImportDataModal
          isOpen={isImportModalOpen}
          onClose={() => setIsImportModalOpen(false)}
          onImport={(headers, rows) => importUnitData(headers, rows)}
          isImporting={isImporting}
          title="Импорт товаров"
          excelTemplateUrl="/unit_add_new_items_example.xlsx"
          googleTemplateUrl="https://docs.google.com/spreadsheets/d/1kyd3hz5z3x8UtmVyFA8exWsOg9nELGcxkvzrge7Eyns/edit?gid=0#gid=0"
          acceptedFileTypes=".xlsx, .xls"
          revalidateTable={revalidateTable}
        />
        <ConfirmDeleteModal
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          onConfirm={handleDeleteConfirmed}
          isLoading={isDeleting}
          count={selectedItems.length}
        />
        <div className={styles.tableContainer}>
          <BaseTableProvider
            value={{
              allTags: allTags,
              revalidateTags,
              revalidateTable,
              importUnitData,
              selectedCabinetSid,
              setSelectedCabinetSid,
            }}
          >
            <TableContext value={{ tableRef }}>
              <BaseTable
                ref={tableRef}
                revalidate={revalidateTable}
                columns={newColumns as unknown as Column[]}
                updateSort={updateSort}
                curFilters={curFilters}
                setCurFilters={setCurFilters}
                currentColumns={currentColumns}
                setCurrentColumns={setCurrentColumns}
                fixedColumns={fixedColumns as unknown as Array<Column | undefined>}
                scrollableColumns={scrollableColumns as unknown as Column[]}
                filterFields={filterFields}
                allWidth={allWidth}
                groups={groups as unknown as Array<{ title: string | null; columns: Column[]; groupColor?: string }>}
                pageData={unitData}
                curSortValue={curSortValue}
                curSort={curSort}
                enrichPageData={enrichPageData}
                isLoadingData={false}
                totalData={totalData}
                onOptimisticUpdate={(rowIndex, field, value) => {
                  setUnitData((prev) => {
                    const newData = [...prev];
                    if (newData[rowIndex]) {
                      newData[rowIndex] = { ...newData[rowIndex], [field]: value };
                    }
                    return newData;
                  });
                }}
              ></BaseTable>
            </TableContext>
          </BaseTableProvider>
        </div>
      </div>
    </LayoutTablePage>
  );
}
