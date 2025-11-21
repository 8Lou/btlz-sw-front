'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useAuthRedirect } from '@/hooks/useAuthRedirect';
import Spinner from '@/shared/ui/spinner/Spinner';
import { useParams, useRouter } from 'next/navigation';
import Modal from '@/shared/ui/modal/Modal';
import Button from '@/shared/ui/button/Button';
import Input from '@/shared/ui/input/Input';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { ImportDataModal } from '@/components/ImportDataModal';
import {
  addUnitData,
  deleteUnitData,
  getTags,
  importUnitData as apiImportUnitData,
  UnitInputPayload,
  WbTag,
} from '@/api/api';
import { normalizeRows } from '@/utils/normalizeRows';
import ConfirmDeleteModal from '@/shared/ui/modal/ConfirmDeleteModal';
import LayoutTablePage from '@/shared/ui/layouts/LayoutTablePage';
import { russianColumnsNames } from '../table-configs/russianColumnsNames';
import { ToastType } from '@/contexts/ToastContext/types';
import BaseTable from '@/components/baseTable/BaseTable';
import { columns as newColumns } from '@/app/unit/new-unit/columns';
import { BaseTableProvider } from '@/components/baseTable/BaseTableContext';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import { Row } from '@/components/baseTable/types';
import { UseUnitTableData } from '@/app/unit/components/tableHooks';
import { useTable } from '@/components/baseTable/hooks';
import styles from './unitMainStyles.module.scss';

interface UnitMainProps {
  searchParams: URLSearchParams;
}

export const defaultItemsLength = 10;
export const initialLoadItems = 20;
export const loadMoreItems = 5;

export default function UnitMain({ searchParams }: UnitMainProps) {
  const params = useParams();
  const router = useRouter();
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
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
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

  const [isFiltersVisible, setIsFiltersVisible] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);
  const hasInitializedRef = useRef(false);
  const [revalidationFlag, setRevalidationFlag] = React.useState(false);
  const revalidateTable = () => {
    setRevalidationFlag(!revalidationFlag);
  };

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
    const params = new URLSearchParams(searchParams.toString());
    const filters = {
      nmId: params.get('nmId') ? Number(params.get('nmId')) : undefined,
      brand: params.get('brand') || undefined,
      subjectName: params.get('subjectName') || undefined,
      vendorCode: params.get('vendorCode') || undefined,
      tags: params.get('tags') || undefined,
      sebesRub:
        params.get('sebesRub') === 'true'
          ? true
          : params.get('sebesRub') === 'false'
            ? false
            : undefined,
      fulfillment:
        params.get('fulfillment') === 'true'
          ? true
          : params.get('fulfillment') === 'false'
            ? false
            : undefined,
      itemsWithoutData:
        params.get('itemsWithoutData') === 'true'
          ? true
          : params.get('itemsWithoutData') === 'false'
            ? false
            : undefined,
    };

    return filters;
  }, [searchParams]);

  const getItemsPerPageFromParams = React.useCallback(() => {
    const params = new URLSearchParams(searchParams.toString());
    const itemsPerPage = params.get('itemsPerPage');
    return itemsPerPage ? Number(itemsPerPage) : defaultItemsLength;
  }, [searchParams]);

  const [addForm, setAddForm] = useState<Record<string, string>>({
    date: new Date().toISOString().slice(0, 10),
    nmId: '',
    sebesRub: '',
    taxType: '',
    tax: '',
    vatPerc: '',
    averageLogistics: '',
    averageAcquiringRub: '',
    averageAcceptanceRub: '',
    averageStorage: '',
    buyoutPercentSpecial: '',
    boxDeliveryBase: '',
    boxDeliveryLiter: '',
    boxStorageBase: '',
    boxStorageLiter: '',
    buyoutPercent: '',
    buyoutPercentMan: '',
    turnover: '',
    percMp: '',
    percMpMan: '',
    discountedPrice: '',
    volume: '',
    spp: '',
    markirovkaRub: '',
    additionalCosts: '',
    priemkaBaseL: '',
    drr: '',
    deliveryMpWithBuyoutRubMan: '',
    hranenieRubMan: '',
    discountedPriceWithSpp: '',
    logisticPlanWithBuyoutPerc: '',
    perDayStorageFeeCalc: '',
    acquiringPerc: '',
    perDayStorageFeeReport: '',
    priemkaRub: '',
    hranenieRub: '',
    deliveryMpWithBuyoutRub: '',
  });
  const [isAdding, setIsAdding] = useState(false);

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
        setIsFiltersVisible(true);
      } else {
        setFilters(filtersFromParams);
      }
      hasInitializedRef.current = true;
    } else {
      setFilters(filtersFromParams);
      if (hasFiltersInURL) {
        setIsFiltersVisible(true);
      } else {
        setIsFiltersVisible(false);
      }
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

  const { unitData, enrichPageData, filterFields, totalData } = UseUnitTableData(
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
      const response = await apiImportUnitData(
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

  const handleAddFormChange = (field: string, value: string) => {
    setAddForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleAddSubmit = async () => {
    if (!addForm.sebesRub || !addForm.taxType || !addForm.tax || !addForm.vatPerc) {
      showToast('Заполните обязательные поля (со звездочкой *)', ToastType.Error);
      return;
    }
    setIsAdding(true);
    try {
      if (!selectedCabinetSid) {
        showToast('Выберите кабинет', ToastType.Error);
        setIsAdding(false);
        return;
      }

      const payload: UnitInputPayload = {
        nm_id: Number(addForm.nmId) || addForm.nmId,
        sebes_rub: Number(addForm.sebesRub) || addForm.sebesRub,
        tax_type: addForm.taxType,
        tax: Number(addForm.tax) || addForm.tax,
        vat_perc: Number(addForm.vatPerc) || addForm.vatPerc,
      };

      const optionalFields: Record<string, string> = {
        average_logistics: addForm.averageLogistics,
        average_acquiring_rub: addForm.averageAcquiringRub,
        average_acceptance_rub: addForm.averageAcceptanceRub,
        average_storage: addForm.averageStorage,
        buyout_percent_special: addForm.buyoutPercentSpecial,
        box_delivery_base: addForm.boxDeliveryBase,
        box_delivery_liter: addForm.boxDeliveryLiter,
        box_storage_base: addForm.boxStorageBase,
        box_storage_liter: addForm.boxStorageLiter,
        buyout_percent: addForm.buyoutPercent,
        buyout_percent_man: addForm.buyoutPercentMan,
        turnover: addForm.turnover,
        perc_mp: addForm.percMp,
        perc_mp_man: addForm.percMpMan,
        discounted_price: addForm.discountedPrice,
        volume: addForm.volume,
        spp: addForm.spp,
        markirovka_rub: addForm.markirovkaRub,
        additional_costs: addForm.additionalCosts,
        priemka_base_l: addForm.priemkaBaseL,
        drr: addForm.drr,
        delivery_mp_with_buyout_rub_man: addForm.deliveryMpWithBuyoutRubMan,
        hranenie_rub_man: addForm.hranenieRubMan,
        discounted_price_with_spp: addForm.discountedPriceWithSpp,
        logistic_plan_with_buyout_perc: addForm.logisticPlanWithBuyoutPerc,
        per_day_storage_fee_calc: addForm.perDayStorageFeeCalc,
        acquiring_perc: addForm.acquiringPerc,
        per_day_storage_fee_report: addForm.perDayStorageFeeReport,
        priemka_rub: addForm.priemkaRub,
        hranenie_rub: addForm.hranenieRub,
        delivery_mp_with_buyout_rub: addForm.deliveryMpWithBuyoutRub,
      };
      Object.entries(optionalFields).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          payload[key] = value;
        }
      });
      await addUnitData(id, selectedCabinetSid, addForm.date, payload);
      showToast('Товар добавлен', ToastType.Access);
      setIsAddModalOpen(false);
      setAddForm({
        date: new Date().toISOString().slice(0, 10),
        nmId: '',
        sebesRub: '',
        taxType: '',
        tax: '',
        vatPerc: '',
        averageLogistics: '',
        averageAcquiringRub: '',
        averageAcceptanceRub: '',
        averageStorage: '',
        buyoutPercentSpecial: '',
        boxDeliveryBase: '',
        boxDeliveryLiter: '',
        boxStorageBase: '',
        boxStorageLiter: '',
        buyoutPercent: '',
        buyoutPercentMan: '',
        turnover: '',
        percMp: '',
        percMpMan: '',
        discountedPrice: '',
        volume: '',
        spp: '',
        markirovkaRub: '',
        additionalCosts: '',
        priemkaBaseL: '',
        drr: '',
        deliveryMpWithBuyoutRubMan: '',
        hranenieRubMan: '',
        discountedPriceWithSpp: '',
        logisticPlanWithBuyoutPerc: '',
        perDayStorageFeeCalc: '',
        acquiringPerc: '',
        perDayStorageFeeReport: '',
        priemkaRub: '',
        hranenieRub: '',
        deliveryMpWithBuyoutRub: '',
      });
      fetchAllData();
    } catch {
      showToast('Ошибка добавления товара', ToastType.Error);
    } finally {
      setIsAdding(false);
    }
  };

  const handleDeleteConfirmed = async () => {
    setIsDeleting(true);
    try {
      let body;
      if (selectedItems.length === 1) {
        const item = selectedItems[0];
        body = {
          workspaceId:
            typeof item.workspaceId === 'string'
              ? Number(item.workspaceId)
              : item.workspaceId || id,
          sid: String(item.sid),
          date: String(item.date),
          nmId: String(item.nm_id || item.nmId),
        };
      } else {
        body = {
          items: selectedItems.map((item) => ({
            workspaceId:
              typeof item.workspaceId === 'string'
                ? Number(item.workspaceId)
                : item.workspaceId || id,
            sid: String(item.sid),
            date: String(item.date),
            nmId: String(item.nm_id || item.nmId),
          })),
        };
      }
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
        <Modal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          title="Добавить товар"
        >
          <div className="flex flex-col gap-4 max-h-[70vh] overflow-y-auto p-1">
            {Object.keys(addForm).map((field) => (
              <Input
                key={field}
                label={
                  russianColumnsNames[field]
                    ? `${russianColumnsNames[field]}${['sebesRub', 'taxType', 'tax', 'vatPerc'].includes(field) ? '*' : ''}`
                    : `${field}${['sebesRub', 'taxType', 'tax', 'vatPerc'].includes(field) ? '*' : ''}`
                }
                value={addForm[field]}
                onChange={(e) => handleAddFormChange(field, e.target.value)}
                required={['sebesRub', 'taxType', 'tax', 'vatPerc'].includes(field)}
              />
            ))}
            <Button onClick={handleAddSubmit} disabled={isAdding}>
              {isAdding ? <Spinner /> : 'Добавить'}
            </Button>
          </div>
        </Modal>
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
          <BaseTable
            revalidate={revalidateTable}
            columns={newColumns}
            updateSort={updateSort}
            curFilters={curFilters}
            setCurFilters={setCurFilters}
            currentColumns={currentColumns}
            setCurrentColumns={setCurrentColumns}
            fixedColumns={fixedColumns}
            scrollableColumns={scrollableColumns}
            filterFields={filterFields}
            allWidth={allWidth}
            groups={groups}
            pageData={unitData}
            curSortValue={curSortValue}
            curSort={curSort}
            enrichPageData={enrichPageData}
            isLoadingData={false}
            totalData={totalData}
          ></BaseTable>
        </BaseTableProvider>
        <div
          className={`overflow-auto transition-all duration-500 ease-in-out ${
            isFiltersVisible ? 'pt-0.5' : ''
          }`}
        ></div>
      </div>
    </LayoutTablePage>
  );
}
