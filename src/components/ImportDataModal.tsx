"use client";

import React, {useState} from 'react';
import Modal from '@/shared/ui/modal/Modal';
import {Select} from '@/shared/ui/select/Select';
import Button from "@/shared/ui/button/Button";
import {Download} from "lucide-react";
import Input from "@/shared/ui/input/Input";
import Spinner from "@/shared/ui/spinner/Spinner";
import * as XLSX from 'xlsx';
import {useToast} from "@/hooks/ToastContext";

export type ImportType = 'excel' | 'google';

export interface ParsedData<T = Record<string, string | number | null>> {
    headers: string[];
    rows: T[];
}

export interface ImportDataModalProps<T = Record<string, string | number | null>> {
    isOpen: boolean;
    onClose: () => void;
    onImport: (headers: string[], rows: T[]) => Promise<void>;
    title?: string;
    excelTemplateUrl?: string;
    googleTemplateUrl?: string;
    acceptedFileTypes?: string;
    isImporting?: boolean;
}

export function ImportDataModal<T = Record<string, string | number | null>>({
                                                                                isOpen,
                                                                                onClose,
                                                                                onImport,
                                                                                title = "Импорт данных",
                                                                                excelTemplateUrl = "/unit_example.xlsx",
                                                                                googleTemplateUrl = "https://docs.google.com/spreadsheets/d/1gNRjtfpguA7FEKv3W8qtPHIdgPgddqku9J1W3ExgtGI/edit?usp=sharing",
                                                                                acceptedFileTypes = ".xlsx, .xls",
                                                                                isImporting = false
                                                                            }: ImportDataModalProps<T>) {
    const {showToast} = useToast();
    const [importType, setImportType] = useState<ImportType>('excel');
    const [sheetUrl, setSheetUrl] = useState('');
    const [selectedFileName, setSelectedFileName] = useState('');
    const [parsedData, setParsedData] = useState<ParsedData<T> | null>(null);
    const [localIsImporting, setLocalIsImporting] = useState(false);

    const currentIsImporting = isImporting || localIsImporting;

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
                        const obj: Record<string, string | number | null> = {};
                        headers.forEach((col, idx) => {
                            obj[col] = row[idx] as string | number;
                        });
                        return obj as T;
                    })
                    .filter(rowObj =>
                        Object.values(rowObj as Record<string, unknown>).some(
                            val => val !== undefined && val !== null && val !== ''
                        )
                    );

                setParsedData({headers, rows});
            }
        };

        reader.readAsBinaryString(file);
    };

    const handleFileImport = async () => {
        if (!parsedData) return;

        setLocalIsImporting(true);
        try {
            await onImport(parsedData.headers, parsedData.rows);
            handleClose();
        } catch (error) {
            console.error('Import error:', error);
        } finally {
            setLocalIsImporting(false);
        }
    };

    const handleImportFromGoogleSheet = async () => {
        if (!sheetUrl.trim()) return;

        setLocalIsImporting(true);
        try {
            const match = sheetUrl.match(/\/d\/([a-zA-Z0-9-_]+)/);
            if (!match) {
                throw new Error('Невалидная ссылка Google Таблицы');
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
                const rows = dataArr.slice(1)
                    .map((row: unknown[]) => {
                        const obj: Record<string, string | number | null> = {};
                        headers.forEach((col, idx) => {
                            obj[col] = row[idx] as string | number;
                        });
                        return obj as T;
                    })
                    .filter(rowObj =>
                        Object.values(rowObj as Record<string, unknown>).some(
                            val => val !== undefined && val !== null && val !== ''
                        )
                    );

                await onImport(headers, rows);
                handleClose();
            }
        } catch (error) {
            showToast('Ошибка импорта из Google Таблиц, пожалуйста проверьте открыт ли доступ к файлу по ссылке', 'error');
            throw error;
        } finally {
            setLocalIsImporting(false);
        }
    };

    const handleClose = () => {
        setImportType('excel');
        setSheetUrl('');
        setSelectedFileName('');
        setParsedData(null);
        onClose();
    };

    return (
        <Modal
            size="sm"
            isOpen={isOpen}
            onClose={handleClose}
            title={title}
        >
            <div className="flex flex-col gap-4 max-w-[450px]">
                <p>
                    <span className="font-semibold text-yellow-600">Внимание:</span> для успешного импорта
                    данных из Excel или Google Таблиц, используйте наш{' '}
                    <a
                        href={googleTemplateUrl}
                        className="text-blue-600 underline"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        шаблон Google Таблиц
                    </a>{' '}
                    или{' '}
                    <a
                        href={excelTemplateUrl}
                        className="text-blue-600 underline"
                        download
                    >
                        скачайте шаблон Excel
                    </a>.
                </p>

                <Select
                    value={importType}
                    onChange={val => setImportType(val as ImportType)}
                    options={['excel', 'google']}
                    renderOption={val => val === 'excel' ? 'Excel файл' : 'Google Sheets'}
                />

                {importType === 'excel' && (
                    <div className="flex flex-col gap-4">
                        <label>Загрузите Excel файл ({acceptedFileTypes}):</label>
                        <input
                            id="excel-file-input"
                            type="file"
                            accept={acceptedFileTypes}
                            onChange={handleFileUpload}
                            className="hidden"
                        />
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => document.getElementById('excel-file-input')?.click()}
                            disabled={currentIsImporting}
                        >
                            <Download size={16} className="mr-2"/>
                            Выбрать файл
                        </Button>
                        {selectedFileName && (
                            <span className="text-sm text-gray-600 truncate max-w-xs">
                {selectedFileName}
              </span>
                        )}
                        <Button
                            onClick={handleFileImport}
                            disabled={currentIsImporting || !parsedData}
                        >
                            {currentIsImporting ? <Spinner size="8" color="white"/> : 'Импортировать'}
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
                            disabled={currentIsImporting}
                        />
                        <Button
                            onClick={handleImportFromGoogleSheet}
                            disabled={currentIsImporting || !sheetUrl.trim()}
                        >
                            {currentIsImporting ? <Spinner size="8" color="white"/> : 'Импортировать'}
                        </Button>
                    </div>
                )}
            </div>
        </Modal>
    );
}
