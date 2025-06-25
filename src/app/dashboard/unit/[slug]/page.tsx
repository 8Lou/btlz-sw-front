'use client';

import {ReusableTable} from "@/components/ReusableTable";
import React, {useState, useEffect} from "react";
import {useAuthRedirect} from '@/hooks/useAuthRedirect';
import Spinner from "@/shared/ui/spinner/Spinner";
import {useParams} from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import * as XLSX from 'xlsx';
import Modal from '@/shared/ui/modal/Modal';
import {Select} from '@/shared/ui/select/Select';
import Button from "@/shared/ui/button/Button";
import {Download, Filter} from "lucide-react";
import Input from "@/shared/ui/input/Input";
import {useWorkspace} from '@/contexts/WorkspaceContext';
import {WorkspaceProvider} from '@/contexts/WorkspaceContext';
import {useToast} from "@/hooks/ToastContext";
import { getUnitData, importUnitData as apiImportUnitData } from '@/api/api';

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
    const [parsedExcel, setParsedExcel] = useState<{ headers: string[], rows: UnitRow[] } | null>(null);
    const [isImporting, setIsImporting] = useState(false);
    const [isTableLoading, setIsTableLoading] = useState(false);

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
        const newRow = { ...row };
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

    const fetchTableData = React.useCallback(() => {
        if (!slug) return;
        setIsTableLoading(true);
        getUnitData<UnitRow[]>(slug)
            .then(data => {
                setTableData(data);
                if (data.length > 0) {
                    setColumns(Object.keys(data[0]));
                } else {
                    setColumns([]);
                }
                setCurrentPage(1);
            })
            .catch(e => {
                showToast(e instanceof Error ? e.message : 'Ошибка загрузки данных', 'error');
                setTableData([]);
                setColumns([]);
                setCurrentPage(1);
            })
            .finally(() => setIsTableLoading(false));
    }, [slug, showToast]);

    useEffect(() => {
        fetchTableData();
    }, [fetchTableData]);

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
            const wb = XLSX.read(bstr, { type: 'binary' });
            const wsname = wb.SheetNames[0];
            const ws = wb.Sheets[wsname];
            const dataArr = XLSX.utils.sheet_to_json<string[]>(ws, { header: 1 });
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
                setParsedExcel({ headers, rows });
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
            const wb = XLSX.read(csvText, { type: 'binary' });
            const wsname = wb.SheetNames[0];
            const ws = wb.Sheets[wsname];
            const dataArr = XLSX.utils.sheet_to_json<string[]>(ws, { header: 1 });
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
                    <div className="ml-9 mb-4 flex gap-4 justify-start">
                        <Button
                            variant="outline"
                            onClick={() => setIsImportModalOpen(true)}>
                            <Download size={16}/>
                            Импорт данных
                        </Button>
                        <Button
                            variant="outline"
                            onClick={handleFilterButtonClick}>
                            <Filter size={16}/>
                            Фильтр колонок
                        </Button>
                    </div>
                </div>
                <Modal
                    isOpen={isImportModalOpen}
                    onClose={() => setIsImportModalOpen(false)}
                    title="Импорт данных"
                >
                    <div className="flex flex-col gap-4">
                        <p>
                            <span className="font-semibold text-yellow-600">Внимание:</span> импорт данных из Excel или Google Таблиц должен производиться по специальному&nbsp;
                            <a href="/unit_example.xlsx" download className="text-blue-600 underline">шаблону</a>. Все поля обязательны для заполнения.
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
                                    {isImporting ? <Spinner size="6" color="white" /> : 'Импортировать'}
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
                                    {isImporting ? <Spinner size="6" color="white" /> : 'Импортировать'}
                                </Button>
                            </div>
                        )}
                    </div>
                </Modal>
                {isTableLoading ? (
                    <div className="flex justify-center items-center min-h-[200px]">
                        <Spinner size="6" color="blue-500" />
                    </div>
                ) : (
                    <ReusableTable 
                        data={tableData} 
                        columns={columns} 
                        currentPage={currentPage}
                        setCurrentPage={setCurrentPage}
                        onCellEdit={() => {}}
                        isFilterPopupOpen={isFilterPopupOpen}
                        setIsFilterPopupOpen={setIsFilterPopupOpen}
                    />
                )}
            </div>
        </>
    );
}
