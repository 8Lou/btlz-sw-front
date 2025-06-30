'use client';

import {ReusableTable} from "@/components/ReusableTable";
import React, {useState, useEffect, useRef} from "react";
import {useAuthRedirect} from '@/hooks/useAuthRedirect';
import Spinner from "@/shared/ui/spinner/Spinner";
import {useParams, useRouter} from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import * as XLSX from 'xlsx';
import Modal from '@/shared/ui/modal/Modal';
import {Select} from '@/shared/ui/select/Select';
import Button from "@/shared/ui/button/Button";
import {Download, Filter, Edit2, Trash2, Plus} from "lucide-react";
import Input from "@/shared/ui/input/Input";
import {useWorkspace} from '@/contexts/WorkspaceContext';
import {WorkspaceProvider} from '@/contexts/WorkspaceContext';
import {useToast} from "@/hooks/ToastContext";
import {
    getUnitData,
    importUnitData as apiImportUnitData,
    deleteUnitData,
    addUnitData,
    UnitInputPayload,
    patchUnitInput
} from '@/api/api';
import {routes} from '@/routes/routes';
import {russianColumnsNames} from '@/consts/russianColumnsNames';

type UnitRow = Record<string, string | number | null>;

export default function UnitTablePageWrapper() {
    return (
        <WorkspaceProvider>
            <UnitTable/>
        </WorkspaceProvider>
    );
}

function UnitTable() {
    const params = useParams();
    const router = useRouter();
    const {showToast} = useToast();
    const slug = params?.slug as string;
    const [columns, setColumns] = useState<string[]>([]);
    const [tableData, setTableData] = useState<UnitRow[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const {isAuth, isLoading} = useAuthRedirect();
    const [isImportModalOpen, setIsImportModalOpen] = useState(false);
    const [importType, setImportType] = useState<'excel' | 'google'>('excel');
    const [sheetUrl, setSheetUrl] = useState('');
    const [isFilterPopupOpen, setIsFilterPopupOpen] = useState(false);
    const [selectedFileName, setSelectedFileName] = useState('');
    const {workspace, loading: workspaceLoading, error: workspaceError} = useWorkspace();
    const [selectedCabinetSid, setSelectedCabinetSid] = useState<string>('');
    const [cabinetTouched, setCabinetTouched] = useState(false);
    const [parsedExcel, setParsedExcel] = useState<{ headers: string[], rows: UnitRow[] } | null>(null);
    const [isImporting, setIsImporting] = useState(false);
    const [isTableLoading, setIsTableLoading] = useState(false);
    const [hasNetworkError, setHasNetworkError] = useState(false);
    const [hasRateLimitError, setHasRateLimitError] = useState(false);
    const fetchTableDataRef = useRef<(() => void) | null>(null);
    const [editMode, setEditMode] = useState(false);
    const [selectedItems, setSelectedItems] = useState<UnitRow[]>([]);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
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
    const [showEditHint, setShowEditHint] = useState(false);

    const NUMERIC_FIELDS = [
        "sebes_rub",
        "markirovka_rub",
        "tax",
        "vat_perc",
        "additional_costs",
        "priemka_base_l",
        "drr",
        "discounted_price",
        "volume",
        "spp",
        "perc_mp",
        "turnover",
        "delivery_mp_with_buyout_rub",
        "hranenie_rub",
        "buyout_percent"
    ];

    function normalizeRows(rows: UnitRow[]): UnitRow[] {
        return rows.map(row => {
            const newRow = {...row};
            NUMERIC_FIELDS.forEach(field => {
                if (newRow[field] !== undefined && newRow[field] !== null && newRow[field] !== '') {
                    const value = String(newRow[field])
                        .replace(/[^0-9,.-]/g, '')
                        .replace(',', '.');
                    if (value === '' || value === '-' || value === '.' || value === ',') {
                        newRow[field] = null;
                    } else {
                        const num = Number(value);
                        newRow[field] = isNaN(num) ? null : num;
                    }
                }
            });
            return newRow;
        });
    }

    const fetchTableData = React.useCallback(async () => {
        if (!slug || hasNetworkError || hasRateLimitError) return;

        try {
            setIsTableLoading(true);
            const data = await getUnitData<UnitRow[]>(slug);

            setTableData(data);
            if (data.length > 0) {
                setColumns(Object.keys(data[0]));
            } else {
                setColumns([]);
            }
            setCurrentPage(1);
            setHasNetworkError(false);
            setHasRateLimitError(false);
        } catch (error) {
            const apiError = error as { statusCode?: number; message?: string };
            setTableData([]);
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
        }
    }, [slug, showToast, router, hasNetworkError, hasRateLimitError]);

    // Сохраняем ссылку на функцию
    useEffect(() => {
        fetchTableDataRef.current = fetchTableData;
    }, [fetchTableData]);

    useEffect(() => {
        if (slug) {
            fetchTableData();
        }
    }, [slug, fetchTableData]);

    const importUnitData = async (headers: string[], rows: UnitRow[]) => {
        if (!selectedCabinetSid || !slug) {
            showToast('Выберите кабинет', 'error');
            return;
        }
        const date = new Date().toISOString().slice(0, 10);
        setIsImporting(true);
        try {
            const normalizedRows = normalizeRows(rows);
            const response = await apiImportUnitData(slug, selectedCabinetSid, date, headers, normalizedRows);
            showToast(response.message, 'access');
            setIsImportModalOpen(false);
            setSheetUrl('');
            setSelectedFileName('');
            fetchTableData();
        } catch (e: unknown) {
            showToast(e instanceof Error ? e.message : 'Ошибка импорта', 'error');
        } finally {
            setIsImporting(false);
        }
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setSelectedFileName(file.name);
        const reader = new FileReader();
        reader.onload = (evt) => {
            if (!evt.target?.result) return;
            const bstr = evt.target.result as string;
            const wb = XLSX.read(bstr, {type: 'binary'});
            const wsname = wb.SheetNames[0];
            const ws = wb.Sheets[wsname];
            const dataArr = XLSX.utils.sheet_to_json<string[]>(ws, {header: 1});
            if (dataArr.length > 0) {
                const headers = dataArr[0] as string[];
                const rows = dataArr.slice(1)
                    .map((row: unknown[]) => {
                        const obj: UnitRow = {};
                        headers.forEach((col, idx) => {
                            obj[col] = row[idx] as string | number;
                        });
                        return obj;
                    })
                    .filter(rowObj => Object.values(rowObj).some(val => val !== undefined && val !== null && val !== ''));
                setParsedExcel({headers, rows});
            }
        };
        reader.readAsBinaryString(file);
    };

    const handleImportFromGoogleSheet = async () => {
        if (!selectedCabinetSid || !slug) {
            showToast('Выберите кабинет', 'error');
            return;
        }
        setIsImporting(true);
        try {
            const match = sheetUrl.match(/\/d\/([a-zA-Z0-9-_]+)/);
            if (!match) {
                showToast('Невалидная ссылка Google Таблицы', 'error');
                return;
            }
            const sheetId = match[1];
            const csvUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv`;
            const response = await fetch(csvUrl);
            const csvText = await response.text();
            const wb = XLSX.read(csvText, {type: 'binary'});
            const wsname = wb.SheetNames[0];
            const ws = wb.Sheets[wsname];
            const dataArr = XLSX.utils.sheet_to_json<string[]>(ws, {header: 1});
            if (dataArr.length > 0) {
                const headers = dataArr[0] as string[];
                const rows = dataArr.slice(1).map((row: unknown[]) => {
                    const obj: UnitRow = {};
                    headers.forEach((col, idx) => {
                        obj[col] = row[idx] as string | number;
                    });
                    return obj;
                }).filter(rowObj => Object.values(rowObj).some(val => val !== undefined && val !== null && val !== ''));
                await importUnitData(headers, rows);
            }
        } catch {
            showToast('Ошибка импорта из Google Таблиц', 'error');
        } finally {
            setIsImporting(false);
        }
    };

    const handleFilterButtonClick = () => {
        setIsFilterPopupOpen(!isFilterPopupOpen);
    };

    const handleFileImport = () => {
        if (!selectedCabinetSid) {
            showToast('Выберите кабинет', 'error');
            return;
        }
        if (!parsedExcel) return;
        importUnitData(parsedExcel.headers, parsedExcel.rows);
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
            // Формируем тело запроса с нужными ключами
            const payload: UnitInputPayload = {
                nm_id: Number(addForm.nmId) || addForm.nmId,
                sebes_rub: Number(addForm.sebesRub) || addForm.sebesRub,
                tax_type: addForm.taxType,
                tax: Number(addForm.tax) || addForm.tax,
                vat_perc: Number(addForm.vatPerc) || addForm.vatPerc,
            };
            // Добавляем только заполненные опциональные поля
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
                slug,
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
            fetchTableData();
        } catch {
            showToast('Ошибка добавления товара', 'error');
        } finally {
            setIsAdding(false);
        }
    };

    // Разрешённые для PATCH поля (camelCase)
    const editableApiFields = [
        'sebesRub', 'markirovkaRub', 'taxType', 'tax', 'vatPerc', 'additionalCosts', 'priemkaBaseL', 'drr',
        'discountedPrice', 'volume', 'spp', 'percMp', 'turnover', 'deliveryMpWithBuyoutRub', 'hranenieRub', 'buyoutPercent'
    ];

    const handleCellEdit = async (rowIndex: number, column: string, value: string | number) => {
        try {
            const row = tableData[rowIndex];
            if (!row.sid || !row.workspaceSlug || !row.date || !row.nmId) {
                showToast('Не хватает данных для обновления', 'error');
                return;
            }
            if (!editableApiFields.includes(column)) {
                showToast('Это поле нельзя редактировать', 'error');
                return;
            }
            await patchUnitInput({
                sid: String(row.sid),
                workspaceSlug: String(row.workspaceSlug),
                date: String(row.date),
                nmId: String(row.nmId),
                field: column,
                value,
            });
            showToast('Значение обновлено', 'access');
            fetchTableData();
        } catch {
            showToast('Ошибка обновления', 'error');
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Spinner size="6" color="blue-500"/>
            </div>
        );
    }

    if (!isAuth) return null;

    if (!slug) return null

    return (
        <>
            <Sidebar/>
            <div className="p-4 ml-11 mt-20">
                <div className="flex flex-col gap-4">
                    <h1 className="text-2xl ml-9 font-semibold">UNIT</h1>
                    {workspaceLoading && <span className="w-1/10"><Spinner size="6" color="blue-500"/></span>}
                    {workspace && <span className="ml-9 text-gray-500">{workspace.name}</span>}
                    {workspaceError && <span className="ml-9 text-red-500">{workspaceError}</span>}
                    <div className="ml-9 w-1/4">
                        <Select
                            variant="outline"
                            value={selectedCabinetSid}
                            onChange={val => {
                                setSelectedCabinetSid(val);
                                setCabinetTouched(true);
                            }}
                            options={workspace?.wbCabinet?.map(cab => cab.sid) || []}
                            renderOption={sid => {
                                const cab = workspace?.wbCabinet?.find(c => c.sid === sid);
                                return cab ? cab.name : sid;
                            }}
                            placeholder="Выберите кабинет"
                        />
                        {cabinetTouched && !selectedCabinetSid && (
                            <div className="text-xs text-red-500 mt-1 ml-1">Пожалуйста, выберите кабинет</div>
                        )}
                        <style jsx>{`
                            .select-outline {
                                border-color: #ef4444 !important;
                            }
                        `}</style>
                    </div>
                    <div className="ml-9 flex gap-4 justify-start">
                        <Button
                            variant={editMode ? 'primary' : 'outline'}
                            onClick={() => {
                                setCabinetTouched(true);
                                if (!selectedCabinetSid) {
                                    showToast('Выберите кабинет', 'error');
                                    return;
                                }
                                setEditMode((prev) => !prev);
                                setSelectedItems([]);
                            }}
                        >
                            <Edit2 size={16}/>
                            <span className="ml-2">
                                {editMode ? 'Выйти из режима редактирования' : 'Режим редактирования'}
                            </span>

                        </Button>
                        {editMode ?
                            <>
                                <Button
                                    variant="primary"
                                    onClick={() => setIsAddModalOpen(true)}
                                    className="flex items-center gap-2"
                                >
                                    <Plus/> Добавить товар
                                </Button>
                                <Button
                                    variant="ghost-danger"
                                    onClick={() => setIsDeleteModalOpen(true)}
                                    disabled={selectedItems.length === 0}
                                    className="max-w-32 flex items-center gap-2"
                                >
                                    <Trash2 size={16}/>
                                    Удалить {selectedItems.length}
                                </Button>
                            </>
                            :
                            <>
                                <Button
                                    variant="outline"
                                    onClick={() => {
                                        setCabinetTouched(true);
                                        if (!selectedCabinetSid) {
                                            showToast('Выберите кабинет', 'error');
                                            return;
                                        }
                                        setIsImportModalOpen(true);
                                    }}>
                                    <Download size={16}/>
                                    Импорт данных
                                </Button>
                                {tableData.length > 0 && <Button
                                    variant="outline"
                                    onClick={handleFilterButtonClick}>
                                    <Filter size={16}/>
                                    Фильтр колонок
                                </Button>}
                            </>
                        }

                    </div>
                    {editMode && (
                        <div className="ml-9 max-w-2xl">
                            <button
                                className={
                                    `cursor-pointer flex items-center gap-2 text-blue-800 font-semibold rounded-lg px-3 py-2 transition-colors duration-200
                                   focus:outline-none bg-blue-50 hover:bg-blue-100 active:bg-blue-200 border border-transparent`
                                }
                                style={{boxShadow: showEditHint ? '0 2px 8px 0 #dbeafe' : undefined}}
                                onClick={() => setShowEditHint(v => !v)}
                            >
                                {showEditHint ? 'Скрыть подсказку по редактированию' : 'Показать, какие поля можно редактировать'}
                                <span
                                    className={`ml-1 transition-transform duration-300 ease-in-out ${showEditHint ? 'rotate-180' : ''}`}>▼</span>
                            </button>
                            <div
                                style={{
                                    maxHeight: showEditHint ? 400 : 0,
                                    opacity: showEditHint ? 1 : 0,
                                    transition: 'max-height 0.4s cubic-bezier(.4,0,.2,1), opacity 0.3s',
                                    overflow: 'hidden',
                                }}
                            >
                                <div
                                    className="mt-2 p-4 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-900">
                                    <div className="mb-2 font-semibold">Можно редактировать вручную только следующие
                                        поля:
                                    </div>
                                    <ul className="list-disc ml-6 mb-2">
                                        {[
                                            'sebesRub',
                                            'markirovkaRub',
                                            'taxType',
                                            'tax',
                                            'vatPerc',
                                            'additionalCosts',
                                            'priemkaBaseL',
                                            'drr',
                                            'discountedPrice',
                                            'volume',
                                            'spp',
                                            'turnover',
                                            'deliveryMpWithBuyoutRubMan',
                                            'hranenieRub',
                                            'buyoutPercent',
                                        ].map(field => (
                                            <li key={field}>{russianColumnsNames[field] || field}</li>
                                        ))}
                                    </ul>
                                    <div className="mt-2">
                                        <span className="font-semibold">Enter</span> — применить, <span
                                        className="font-semibold">Esc</span> — отмена
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
                <Modal
                    isOpen={isImportModalOpen}
                    onClose={() => setIsImportModalOpen(false)}
                    title="Импорт данных"
                >
                    <div className="flex flex-col gap-4">
                        <p>
                            <span className="font-semibold text-yellow-600">Внимание:</span> импорт данных из Excel или
                            Google Таблиц должен производиться по специальному&nbsp;
                            <a href="/unit_example.xlsx" download className="text-blue-600 underline">шаблону</a>. Все
                            поля обязательны для заполнения.
                        </p>
                        <Select
                            value={selectedCabinetSid}
                            onChange={val => setSelectedCabinetSid(val)}
                            options={workspace?.wbCabinet?.map(cab => cab.sid) || []}
                            renderOption={sid => {
                                const cab = workspace?.wbCabinet?.find(c => c.sid === sid);
                                return cab ? cab.name : sid;
                            }}
                            placeholder="Выберите кабинет"
                        />
                        <Select
                            value={importType}
                            onChange={val => setImportType(val as 'excel' | 'google')}
                            options={['excel', 'google']}
                            renderOption={val => val === 'excel' ? 'Excel файл' : 'Google Sheets'}
                        />
                        {importType === 'excel' && (
                            <div className="flex flex-col gap-4">
                                <label>Загрузите Excel файл (.xlsx, .xls):</label>
                                <input
                                    id="excel-file-input"
                                    type="file"
                                    accept=".xlsx, .xls"
                                    onChange={handleFileUpload}
                                    className="hidden"
                                />
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => document.getElementById('excel-file-input')?.click()}
                                >
                                    <Download size={16} className="mr-2"/>
                                    Выбрать файл
                                </Button>
                                {selectedFileName && (
                                    <span className="text-sm text-gray-600 truncate max-w-xs">{selectedFileName}</span>
                                )}
                                <Button
                                    onClick={handleFileImport}
                                    disabled={isImporting}
                                >
                                    {isImporting ? <Spinner size="6" color="white"/> : 'Импортировать'}
                                </Button>
                            </div>
                        )}
                        {importType === 'google' && (
                            <div className="flex flex-col gap-4">
                                <Input
                                    label="Вставьте ссылку на Google Таблицу:"
                                    placeholder="https://docs.google.com/spreadsheets/d/..."
                                    value={sheetUrl}
                                    onChange={e => setSheetUrl(e.target.value)}
                                />
                                <Button onClick={handleImportFromGoogleSheet} disabled={isImporting}>
                                    {isImporting ? <Spinner size="6" color="white"/> : 'Импортировать'}
                                </Button>
                            </div>
                        )}
                    </div>
                </Modal>
                <Modal
                    isOpen={isDeleteModalOpen}
                    onClose={() => setIsDeleteModalOpen(false)}
                    title="Подтверждение удаления"
                >
                    <div className="p-4">
                        <p className="text-gray-600 mb-6">
                            Вы уверены, что хотите удалить {selectedItems.length} товаров? Это действие нельзя будет
                            отменить.
                        </p>
                        <div className="flex justify-end gap-4">
                            <Button
                                variant="outline"
                                onClick={() => setIsDeleteModalOpen(false)}
                                disabled={isDeleting}
                            >
                                Отмена
                            </Button>
                            <Button
                                variant="primary"
                                className="bg-red-600 hover:bg-red-700"
                                disabled={isDeleting}
                                onClick={async () => {
                                    setIsDeleting(true);
                                    try {
                                        let body;
                                        if (selectedItems.length === 1) {
                                            const item = selectedItems[0];
                                            body = {
                                                workspaceSlug: String(item.workspaceSlug || slug),
                                                sid: String(item.sid),
                                                date: String(item.date),
                                                nmId: String(item.nm_id || item.nmId)
                                            };
                                        } else {
                                            body = {
                                                items: selectedItems.map(item => ({
                                                    workspaceSlug: String(item.workspaceSlug || slug),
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
                                        fetchTableData();
                                    } catch (e) {
                                        showToast(e instanceof Error ? e.message : 'Ошибка удаления', 'error');
                                    } finally {
                                        setIsDeleting(false);
                                    }
                                }}
                            >
                                {isDeleting ? <Spinner size="6" color="white"/> : 'Удалить'}
                            </Button>
                        </div>
                    </div>
                </Modal>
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
                            {isAdding ? <Spinner size="6" color="white"/> : 'Добавить'}
                        </Button>
                    </div>
                </Modal>
                <div className="mt-4">
                    {isTableLoading ? (
                        <div className="flex justify-center items-center min-h-[200px]">
                            <Spinner size="6" color="blue-500"/>
                        </div>
                    ) : hasNetworkError ? (
                        <div className="flex flex-col justify-center items-center min-h-[200px] gap-4">
                            <p className="text-gray-600">Ошибка подключения к серверу</p>
                            <Button
                                onClick={() => {
                                    setHasNetworkError(false);
                                    fetchTableData();
                                }}
                                variant="outline"
                            >
                                Повторить
                            </Button>
                        </div>
                    ) : hasRateLimitError ? (
                        <div className="flex flex-col justify-center items-center min-h-[200px] gap-4">
                            <p className="text-gray-600">Слишком много запросов. Повторите через 15 минут...</p>
                            <Spinner size="6" color="blue-500"/>
                        </div>
                    ) : tableData.length > 0 ? (
                        <ReusableTable
                            data={tableData}
                            columns={columns}
                            currentPage={currentPage}
                            setCurrentPage={setCurrentPage}
                            onCellEdit={handleCellEdit}
                            isFilterPopupOpen={isFilterPopupOpen}
                            setIsFilterPopupOpen={setIsFilterPopupOpen}
                            editMode={editMode}
                            selectedItems={selectedItems}
                            setSelectedItems={setSelectedItems}
                        />
                    ) : (
                        <div className="flex flex-col items-center justify-center min-h-[200px] text-gray-400 text-sm">
                            Нет данных
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
