'use client';

import {ReusableTable} from "@/components/table/ReusableTable";
import React, {useState, useEffect, useRef, useMemo} from "react";
import {useAuthRedirect} from '@/hooks/useAuthRedirect';
import Spinner from "@/shared/ui/spinner/Spinner";
import {useParams, useRouter} from 'next/navigation';
import Modal from '@/shared/ui/modal/Modal';
import Button from "@/shared/ui/button/Button";
import Input from "@/shared/ui/input/Input";
import {useToast} from "@/hooks/ToastContext";
import {ImportDataModal} from '@/components/ImportDataModal';
import {
    getUnitData,
    importUnitData as apiImportUnitData,
    deleteUnitData,
    addUnitData,
    UnitInputPayload,
    patchUnitInput,
    getWbCard
} from '@/api/api';
import {routes} from '@/routes/routes';
import {normalizeRows} from "@/utils/normalizeRows";
import {Row} from "@/components/table/types/types";
import ConfirmDeleteModal from '@/shared/ui/modal/ConfirmDeleteModal';
import LayoutTablePage from "@/shared/ui/layouts/LayoutTablePage";
import { UnitActionButtons } from './UnitActionButtons';
import { UnitFilters } from './UnitFilters';

import {HeaderTableControlPanel} from "@/components/table/HeaderTableControlPanel";
import {hiddenColumns as hiddenColumnsConfig} from "../table-configs/hiddenColumns";
import {columnColors} from "../table-configs/columnColors";
import {russianColumnsNames} from "../table-configs/russianColumnsNames";
import {allowedFieldsForEdit} from "../table-configs/allowedFieldsForEdit";
import {editableColumns} from "../table-configs/editableColumns";
import {russianColumnsDescriptions} from "../table-configs/russianColumnsDescriptions";
import {getConditionalCellColor} from "../table-configs/conditionalCellColors";
import {getGroupStructure} from "../table-configs/columnGroups";
import {isBlockBoundary} from "../table-configs/columnSeparators";

interface WbCard {
    nmId: string | number;
    name: string;
    brand: string;
    subjectName: string;
    vendorCode?: string;
    tags: string[];
}

interface UnitMainProps {
  searchParams: URLSearchParams;
}

export default function UnitMain({ searchParams }: UnitMainProps) {
    const params = useParams();
    const router = useRouter();
    const {showToast} = useToast();
    const id = Number(params?.id);
    const [columns, setColumns] = useState<string[]>([]);
    const [tableData, setTableData] = useState<Row[]>([]);
    const [allData, setAllData] = useState<Row[]>([]);
    const allDataRef = useRef<Row[]>([]);
    const isFetchingRef = useRef(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [nmIdCount, setNmIdCount] = useState(100);
    const [totalCount, setTotalCount] = useState(0);
    const {isAuth, isLoading} = useAuthRedirect();
    const [isImportModalOpen, setIsImportModalOpen] = useState(false);
    const [isImportModalEditOpen, setIsImportModalEditOpen] = useState(false);
    const [selectedCabinetSid, setSelectedCabinetSid] = useState<string>('');
    const [isImporting, setIsImporting] = useState(false);
    const [isTableLoading, setIsTableLoading] = useState(false);
    const [hasNetworkError, setHasNetworkError] = useState(false);
    const [hasRateLimitError, setHasRateLimitError] = useState(false);
    const fetchTableDataRef = useRef<(() => void) | null>(null);
    const [editMode, setEditMode] = useState(false);
    const [selectedItems, setSelectedItems] = useState<Row[]>([]);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [hiddenColumns, setHiddenColumns] = useState<Set<string>>(new Set(hiddenColumnsConfig));
    const [filterOptions, setFilterOptions] = useState<{
        nmIds: number[];
        brands: string[];
        vendorCodes: string[];
        subjectNames: string[];
        tags: string[];
    }>({
        nmIds: [],
        brands: [],
        vendorCodes: [],
        subjectNames: [],
        tags: []
    });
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

    const getFiltersFromParams = React.useCallback(() => {
        const params = new URLSearchParams(searchParams.toString());
        const filters = {
            nmId: params.get('nmId') ? Number(params.get('nmId')) : undefined,
            brand: params.get('brand') || undefined,
            subjectName: params.get('subjectName') || undefined,
            vendorCode: params.get('vendorCode') || undefined,
            tags: params.get('tags') || undefined,
            sebesRub: params.get('sebesRub') === 'true' ? true : params.get('sebesRub') === 'false' ? false : undefined,
            fulfillment: params.get('fulfillment') === 'true' ? true : params.get('fulfillment') === 'false' ? false : undefined,
            itemsWithoutData: params.get('itemsWithoutData') === 'true' ? true : params.get('itemsWithoutData') === 'false' ? false : undefined,
        };
        
        return filters;
    }, [searchParams]);

    const getItemsPerPageFromParams = React.useCallback(() => {
        const params = new URLSearchParams(searchParams.toString());
        const itemsPerPage = params.get('itemsPerPage');
        return itemsPerPage ? Number(itemsPerPage) : 100;
    }, [searchParams]);

    const updateURLWithFilters = React.useCallback((newFilters: typeof filters, newItemsPerPage?: number) => {
        const params = new URLSearchParams(searchParams.toString());

        ['nmId', 'brand', 'subjectName', 'vendorCode', 'tags', 'sebesRub', 'fulfillment', 'itemsWithoutData'].forEach(key => {
            params.delete(key);
        });

        Object.entries(newFilters).forEach(([key, value]) => {
            if (value !== undefined && value !== '') {
                params.set(key, String(value));
            }
        });

        if (newItemsPerPage !== undefined) {
            params.set('itemsPerPage', String(newItemsPerPage));
        }

        router.replace(`/unit/${id}?${params.toString()}`, { scroll: false });
    }, [searchParams, router, id]);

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
        deliveryMpWithBuyoutRub: ''
    });
    const [isAdding, setIsAdding] = useState(false);

    const columnGroupsStructure = useMemo(() => {
        const visibleColumns = columns.filter(col => !hiddenColumns.has(col));
        return getGroupStructure(visibleColumns);
    }, [columns, hiddenColumns]);

    const fetchAllData = React.useCallback(async (page: number = 1, customNmIdCount?: number) => {
        if (!id || isNaN(id)) {
            return;
        }

        if (isFetchingRef.current) {
            return;
        }

        const actualNmIdCount = customNmIdCount ?? nmIdCount;

        try {
            isFetchingRef.current = true;
            setIsTableLoading(true);
            const response = await getUnitData<Row[]>(id, page, actualNmIdCount, filters);
            let data: Row[];
            let total: number;

            if (Array.isArray(response)) {
                data = response;
                total = data.length;
            } else if (response && typeof response === 'object' && 'data' in response) {
                const paginatedResponse = response as {
                    data: Row[];
                    pagination?: {
                        total: number;
                        page?: number;
                        limit?: number;
                        hasNext?: boolean;
                        nmIdTotal?: number;
                    }
                };
                data = paginatedResponse.data || [];
                total = paginatedResponse.pagination?.nmIdTotal || paginatedResponse.pagination?.total || data.length;
            } else {
                data = [];
                total = 0;
            }

            setAllData(data);
            allDataRef.current = data;
            setTotalCount(total);
            setCurrentPage(page);

            if (data.length > 0) {
                const allColumns = Object.keys(data[0]);
                const fixedOrder = ['№', 'basket', 'nmId'];
                const orderedColumns = [
                    ...fixedOrder.filter(col => allColumns.includes(col)),
                    ...allColumns.filter(col => !fixedOrder.includes(col))
                ];
                setColumns(orderedColumns);
            } else {
                setColumns([]);
            }

            setHasNetworkError(false);
            setHasRateLimitError(false);
        } catch (error) {
            console.error('💥 fetchAllData error:', error);
            const apiError = error as { statusCode?: number; message?: string };
            setAllData([]);
            setTableData([]);
            setTotalCount(0);
            setColumns([]);
            setCurrentPage(1);

            const errorMessage = apiError.message || 'Ошибка загрузки данных';
            showToast(errorMessage, 'error');

            if (errorMessage.includes('fetch') || errorMessage.includes('network') ||
                errorMessage.includes('Failed to fetch') || errorMessage.includes('NetworkError') ||
                apiError.statusCode === 401 || errorMessage.includes('Unauthorized')) {
                setHasNetworkError(true);
                if (apiError.statusCode === 401 || errorMessage.includes('Unauthorized')) {
                    try {
                        router.replace(routes.HOME);
                    } catch {
                        window.location.href = routes.HOME;
                    }
                }
            } else if (apiError.statusCode === 429 || errorMessage.includes('Too Many Requests')) {
                setHasRateLimitError(true);
                try {
                    router.replace(routes.HOME);
                } catch {
                    window.location.href = routes.HOME;
                }
            }
        } finally {
            setIsTableLoading(false);
            isFetchingRef.current = false;
        }
    }, [id, router, nmIdCount, filters, showToast]);

    const loadFilterOptions = React.useCallback(async () => {
        try {
            const response = await getWbCard<WbCard[]>(selectedCabinetSid);

            if (response && Array.isArray(response)) {
                const cards = response;

                const nmIds = [...new Set(cards.map((card: WbCard) => Number(card.nmId)).filter(Boolean))] as number[];
                const brands = [...new Set(cards.map((card: WbCard) => card.brand).filter(Boolean))] as string[];
                const vendorCodes = [...new Set(cards.map((card: WbCard) => card.vendorCode).filter(Boolean))] as string[];
                const subjectNames = [...new Set(cards.map((card: WbCard) => card.subjectName).filter(Boolean))] as string[];
                const allTags = cards.flatMap((card: WbCard) => card.tags || []).filter(Boolean);
                const tags = [...new Set(allTags)] as string[];

                const newFilterOptions = {
                    nmIds: nmIds.sort((a, b) => a - b),
                    brands: brands.sort(),
                    vendorCodes: vendorCodes.sort(),
                    subjectNames: subjectNames.sort(),
                    tags: tags.sort()
                };
                setFilterOptions(newFilterOptions);
            }
        } catch (error) {
            console.error('Ошибка загрузки опций фильтров:', error);
        }
    }, [selectedCabinetSid]);

    useEffect(() => {
        if (id && !isNaN(id) && selectedCabinetSid) {
            loadFilterOptions();
        }
    }, [id, loadFilterOptions, selectedCabinetSid]);

    useEffect(() => {
        const filtersFromParams = getFiltersFromParams();
        const itemsPerPageFromURL = getItemsPerPageFromParams();
        const hasFiltersInURL = Object.values(filtersFromParams).some(value => value !== undefined && value !== '');
 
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
        if (hasInitializedRef.current && selectedCabinetSid && id && !hasNetworkError && !hasRateLimitError) {
            fetchAllData();
        }
    }, [filters, nmIdCount, selectedCabinetSid, id, hasNetworkError, hasRateLimitError]);

    useEffect(() => {
        if (isInitializing && selectedCabinetSid && id && !hasNetworkError && !hasRateLimitError) {
            fetchAllData();
            setIsInitializing(false);
        }
    }, [isInitializing, selectedCabinetSid, id, hasNetworkError, hasRateLimitError]);

    const handleFilterChange = React.useCallback((key: string, value: string | number | boolean | undefined) => {
        const resetValues = ['Все бренды', 'Все категории', 'Все тэги'];
        const shouldReset = typeof value === 'string' && resetValues.includes(value);
        
        const newFilters = {
            ...filters,
            [key]: shouldReset || value === '' ? undefined : value
        };
        
        setFilters(newFilters);
        updateURLWithFilters(newFilters);
        setCurrentPage(1);

        if (!isFiltersVisible && value !== undefined && value !== '' && !shouldReset) {
            setIsFiltersVisible(true);
        }
    }, [isFiltersVisible, filters, updateURLWithFilters]);

    const hasActiveFilters = Object.values(filters).some(value => value !== undefined && value !== '');

    const totalPages = totalCount ? Math.ceil(totalCount / nmIdCount) : 1;

    useEffect(() => {
        const dataWithRowNumbers = allData.map((row, index) => ({
            ...row,
            '№': (currentPage - 1) * nmIdCount + index + 1
        }));
        setTableData(dataWithRowNumbers);
    }, [allData, currentPage, nmIdCount]);

    useEffect(() => {
        fetchTableDataRef.current = fetchAllData;
    }, [fetchAllData]);

    const handlePageChange = React.useCallback(async (page: number | ((prev: number) => number)) => {
        const newPage = typeof page === 'function' ? page(currentPage) : page;
        await fetchAllData(newPage);
    }, [fetchAllData, currentPage]);

    const handleItemsPerPageChange = React.useCallback((newNmIdCount: number) => {
        setNmIdCount(newNmIdCount);
        setCurrentPage(1);
        setAllData([]);
        allDataRef.current = [];
        updateURLWithFilters(filters, newNmIdCount);
        fetchAllData(1, newNmIdCount);
    }, [fetchAllData, filters, updateURLWithFilters]);

    const handleColumnToggle = (column: string) => {
        setHiddenColumns(prev => {
            const newHidden = new Set(prev);
            if (newHidden.has(column)) {
                newHidden.delete(column);
            } else {
                newHidden.add(column);
            }
            return newHidden;
        });
    };

    const importUnitData = async (headers: string[], rows: Row[]) => {
        if (!selectedCabinetSid || !id || isNaN(id)) {
            showToast('Выберите кабинет', 'error');
            return;
        }
        const date = new Date().toISOString().slice(0, 10);
        setIsImporting(true);
        try {
            const normalizedRows = normalizeRows(rows);
            const response = await apiImportUnitData(id, selectedCabinetSid, date, headers, normalizedRows);
            showToast(response.message, 'access');
            setIsImportModalOpen(false);
            fetchAllData();
        } catch (e: unknown) {
            showToast(e instanceof Error ? e.message : 'Ошибка импорта', 'error');
        } finally {
            setIsImporting(false);
        }
    };

    const handleAddFormChange = (field: string, value: string) => {
        setAddForm(prev => ({...prev, [field]: value}));
    };

    const handleAddSubmit = async () => {
        if (!addForm.sebesRub || !addForm.taxType || !addForm.tax || !addForm.vatPerc) {
            showToast('Заполните обязательные поля (со звездочкой *)', 'error');
            return;
        }
        setIsAdding(true);
        try {
            if (!selectedCabinetSid) {
                showToast('Выберите кабинет', 'error');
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
            await addUnitData(
                id,
                selectedCabinetSid,
                addForm.date,
                payload
            );
            showToast('Товар добавлен', 'access');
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
                deliveryMpWithBuyoutRub: ''
            });
            fetchAllData();
        } catch {
            showToast('Ошибка добавления товара', 'error');
        } finally {
            setIsAdding(false);
        }
    };

    // TODO move to a separate config
    const editableApiFields = [
        'nmId', 'date', 'sebesRub', 'markirovkaRub', 'taxType', 'tax', 'vatPerc', 'additionalCosts', 'priemkaBaseL', 'drr',
        'discountedPrice', 'volume', 'spp', 'percMp', 'turnover', 'deliveryMpWithBuyoutRub', 'hranenieRub', 'buyoutPercent'
    ];

    const handleCellEdit = async (rowIndex: number, column: string, value: string | number) => {
        try {
            const row = tableData[rowIndex];
            if (!row.sid || !row.workspaceId || !row.date || !row.nmId) {
                showToast('Не хватает данных для обновления', 'error');
                return;
            }
            if (!editableApiFields.includes(column)) {
                showToast('Это поле нельзя редактировать', 'error');
                return;
            }
            await patchUnitInput({
                sid: String(row.sid || selectedCabinetSid),
                workspaceId: typeof row.workspaceId === 'string' ? Number(row.workspaceId) : row.workspaceId || id,
                date: String(row.date),
                nmId: String(row.nmId),
                field: column,
                value,
            });
            showToast('Значение обновлено', 'access');
            fetchAllData();
        } catch {
            showToast('Ошибка обновления', 'error');
        }
    };

    const handleDeleteConfirmed = async () => {
        setIsDeleting(true);
        try {
            let body;
            if (selectedItems.length === 1) {
                const item = selectedItems[0];
                body = {
                    workspaceId: typeof item.workspaceId === 'string' ? Number(item.workspaceId) : item.workspaceId || id,
                    sid: String(item.sid),
                    date: String(item.date),
                    nmId: String(item.nm_id || item.nmId)
                };
            } else {
                body = {
                    items: selectedItems.map(item => ({
                        workspaceId: typeof item.workspaceId === 'string' ? Number(item.workspaceId) : item.workspaceId || id,
                        sid: String(item.sid),
                        date: String(item.date),
                        nmId: String(item.nm_id || item.nmId)
                    }))
                };
            }
            await deleteUnitData(body);
            showToast('Удаление успешно', 'access');
            setIsDeleteModalOpen(false);
            setEditMode(false);
            setSelectedItems([]);
            fetchAllData();
        } catch (e) {
            showToast(e instanceof Error ? e.message : 'Ошибка удаления', 'error');
        } finally {
            setIsDeleting(false);
        }
    };

    //TODO move to a separate config
    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Spinner size="8" color="blue-500"/>
            </div>
        );
    }

    if (!isAuth) return null;

    if (!id) return null

    return (
        <LayoutTablePage>
            <HeaderTableControlPanel
                pageName="UNIT"
                russianColumnsNames={russianColumnsNames}
                buttons={
                    <UnitActionButtons
                        hasActiveFilters={hasActiveFilters}
                        isFiltersVisible={isFiltersVisible}
                        filters={filters}
                        selectedCabinetSid={selectedCabinetSid}
                        showToast={showToast}
                        setIsFiltersVisible={setIsFiltersVisible}
                        setIsImportModalOpen={setIsImportModalOpen}
                    />
                }
                filters={
                    <UnitFilters
                        isFiltersVisible={isFiltersVisible}
                        filters={filters}
                        filterOptions={filterOptions}
                        handleFilterChange={handleFilterChange}
                    />
                }
                selectedCabinetSid={selectedCabinetSid}
                setSelectedCabinetSid={(sid: string | number) => setSelectedCabinetSid(String(sid))}
                tableDataLength={tableData.length}
                columns={columns}
                hiddenColumns={hiddenColumns}
                handleColumnToggle={handleColumnToggle}
                itemsPerPage={nmIdCount}
                setItemsPerPage={handleItemsPerPageChange}
            />
            <ImportDataModal
                isOpen={isImportModalOpen}
                onClose={() => setIsImportModalOpen(false)}
                onImport={(headers, rows) => importUnitData(headers, rows)}
                isImporting={isImporting}
                title="Импорт товаров"
                excelTemplateUrl="/unit_add_new_items_example.xlsx"
                googleTemplateUrl="https://docs.google.com/spreadsheets/d/1kyd3hz5z3x8UtmVyFA8exWsOg9nELGcxkvzrge7Eyns/edit?gid=0#gid=0"
                acceptedFileTypes=".xlsx, .xls"
            />
            <ImportDataModal
                isOpen={isImportModalEditOpen}
                onClose={() => setIsImportModalEditOpen(false)}
                onImport={(headers, rows) => importUnitData(headers, rows)}
                isImporting={isImporting}
                title="Импорт товаров"
                excelTemplateUrl="/unit_example.xlsx"
                googleTemplateUrl="https://docs.google.com/spreadsheets/d/1gNRjtfpguA7FEKv3W8qtPHIdgPgddqku9J1W3ExgtGI/edit?usp=sharing"
                acceptedFileTypes=".xlsx, .xls"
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
                                russianColumnsNames[field] ?
                                    `${russianColumnsNames[field]}${['sebesRub', 'taxType', 'tax', 'vatPerc'].includes(field) ? '*' : ''}` :
                                    `${field}${['sebesRub', 'taxType', 'tax', 'vatPerc'].includes(field) ? '*' : ''}`
                            }
                            value={addForm[field]}
                            onChange={e => handleAddFormChange(field, e.target.value)}
                            required={['sebesRub', 'taxType', 'tax', 'vatPerc'].includes(field)}
                        />
                    ))}
                    <Button onClick={handleAddSubmit} disabled={isAdding}>
                        {isAdding ? <Spinner size="8" color="white"/> : 'Добавить'}
                    </Button>
                </div>
            </Modal>
            <div className={`overflow-auto transition-all duration-500 ease-in-out ${
                isFiltersVisible ? 'pt-0.5' : ''
            }`}>
                <ReusableTable
                    data={tableData}
                    columns={columns}
                    currentPage={currentPage}
                    setCurrentPage={handlePageChange}
                    onCellEdit={handleCellEdit}
                    editMode={editMode}
                    selectedItems={selectedItems}
                    setSelectedItems={setSelectedItems}
                    editableColumns={editableColumns}
                    allowedFieldsForEdit={allowedFieldsForEdit}
                    columnColors={columnColors}
                    russianColumnsNames={russianColumnsNames}
                    russianColumnsDescriptions={russianColumnsDescriptions}
                    hiddenColumns={hiddenColumns}
                    setHiddenColumns={setHiddenColumns}
                    isTableLoading={isTableLoading || isInitializing}
                    hasNetworkError={hasNetworkError}
                    hasRateLimitError={hasRateLimitError}
                    onRetry={() => {
                        setHasNetworkError(false);
                        fetchAllData(1, nmIdCount);
                    }}
                    totalCount={totalCount}
                    totalPages={totalPages}
                    getConditionalCellColor={getConditionalCellColor}
                    columnGroups={columnGroupsStructure}
                    isBlockBoundary={isBlockBoundary}
                />
            </div>
        </LayoutTablePage>
    );
}
