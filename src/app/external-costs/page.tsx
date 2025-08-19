'use client';

import React, {useEffect, useRef, useState} from "react";
import Button from "@/shared/ui/button/Button";
import {useToast} from "@/hooks/ToastContext";
import {Edit2, Trash2, Download, Plus} from "lucide-react";
import type { Row } from "@/components/table/types/types";
import {useWorkspace} from "@/contexts/WorkspaceContext";
import {ImportDataModal} from "@/components/ImportDataModal";
import {getExternalCostsData, importExternalCostsData} from "@/api/api";
import { useParams } from 'next/navigation';
import Spinner from "@/shared/ui/spinner/Spinner";
import {ReusableTable} from "@/components/table/ReusableTable";
import ConfirmDeleteModal from '@/shared/ui/modal/ConfirmDeleteModal';
import { deleteExternalCost } from '@/api/api';
import { addExternalCost } from '@/api/api';
import Modal from '@/shared/ui/modal/Modal';
import Input from '@/shared/ui/input/Input';
import LayoutTablePage from "@/shared/ui/layouts/LayoutTablePage";
import {HeaderTableControlPanel} from "@/components/table/HeaderTableControlPanel";
import {hiddenColumns as hiddenColumnsConfig} from "./table-configs/hiddenColumns";
import {russianColumnsNames} from "./table-configs/russianColumnsNames";
import {columnColors} from "@/app/external-costs/table-configs/columnColors";

export default function ExternalCostsPage() {
    const [data, setData] = useState<Row[]>([]);
    const [columns, setColumns] = useState<string[]>([]);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isAdding, setIsAdding] = useState(false);
    const [addForm, setAddForm] = useState({
        nmId: '',
        source: '',
        dateIntegration: '',
        dateEnd: '',
        costs: '',
        comment: ''
    });
    const [, setOriginalData] = useState<Row[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [editMode, setEditMode] = useState(false);
    const [selectedItems, setSelectedItems] = useState<Row[]>([]);
    const [selectedCabinetSid, setSelectedCabinetSid] = useState('');
    const [isImportModalOpen, setIsImportModalOpen] = useState(false);
    const [isImporting, setIsImporting] = useState(false);
    const [isTableLoading, setIsTableLoading] = useState(false);
    const [hasNetworkError, setHasNetworkError] = useState(false);
    const [hasRateLimitError, setHasRateLimitError] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [hiddenColumns, setHiddenColumns] = useState<Set<string>>(new Set(hiddenColumnsConfig));
    const fetchTableDataRef = useRef<(() => void) | null>(null);
    const {workspace} = useWorkspace();
    const { showToast } = useToast();
    const params = useParams();
    const id = Number(params?.id);

    const handleAddFormChange = (field: string, value: string) => {
        setAddForm(prev => ({ ...prev, [field]: value }));
    };

    const handleAddSubmit = async () => {
        const wsId = workspace?.id;
        if (!wsId) {
            showToast('Не удалось определить workspaceId', 'error');
            return;
        }
        if (!selectedCabinetSid) {
            showToast('Выберите кабинет', 'error');
            return;
        }
        if (!addForm.nmId || !addForm.source || !addForm.dateIntegration || !addForm.dateEnd || !addForm.costs) {
            showToast('Заполните все обязательные поля', 'error');
            return;
        }
        setIsAdding(true);
        try {
            await addExternalCost({
                workspaceId: typeof wsId === 'string' ? Number(wsId) : wsId,
                sid: selectedCabinetSid,
                nmId: Number(addForm.nmId),
                source: addForm.source,
                dateIntegration: addForm.dateIntegration,
                dateEnd: addForm.dateEnd,
                costs: Number(addForm.costs),
                comment: addForm.comment
            });
            showToast('Внешний расход добавлен', 'access');
            setIsAddModalOpen(false);
            setAddForm({ nmId: '', source: '', dateIntegration: '', dateEnd: '', costs: '', comment: '' });
            await fetchTableDataRef.current?.();
        } catch (e) {
            showToast(e instanceof Error ? e.message : 'Ошибка добавления', 'error');
        } finally {
            setIsAdding(false);
        }
    };

    const fetchTableData = React.useCallback(async () => {
        if (!id || isNaN(id) || hasNetworkError || hasRateLimitError) return;
        try {
            setIsTableLoading(true);
            const apiData = await getExternalCostsData<Row[] | { data: Row[] }>(id);
            const rows = Array.isArray(apiData) ? apiData : (Array.isArray(apiData.data) ? apiData.data : []);
            setData(rows);
            setOriginalData(rows);
            if (rows.length > 0) {
                setColumns(Object.keys(rows[0]));
            } else {
                setColumns([]);
            }
            setHasNetworkError(false);
            setHasRateLimitError(false);
        } catch (error) {
            setData([]);
            setOriginalData([]);
            setColumns([]);
            const apiError = error as { statusCode?: number; message?: string };
            const errorMessage = apiError.message || 'Ошибка загрузки данных';
            showToast(errorMessage, 'error');
            if (
                errorMessage.includes('fetch') || errorMessage.includes('network') ||
                errorMessage.includes('Failed to fetch') || errorMessage.includes('NetworkError') ||
                apiError.statusCode === 401 || errorMessage.includes('Unauthorized')
            ) {
                setHasNetworkError(true);
            } else if (apiError.statusCode === 429 || errorMessage.includes('Too Many Requests')) {
                setHasRateLimitError(true);
            }
        } finally {
            setIsTableLoading(false);
        }
    }, [id, hasNetworkError, hasRateLimitError, showToast]);

    useEffect(() => {
        fetchTableDataRef.current = fetchTableData;
    }, [fetchTableData]);

    useEffect(() => {
        if (id) {
            fetchTableData();
        } else {
            setData([]);
            setOriginalData([]);
        }
    }, [id, fetchTableData]);

    const handleDelete = () => {
        setIsDeleteModalOpen(true);
    };

    const handleImportExternalCostsData = async (headers: string[], rows: Record<string, string | number | null>[]) => {
        if (!selectedCabinetSid || !id || isNaN(id)) {
            showToast('Выберите кабинет', 'error');
            return;
        }
        const date = new Date().toISOString().slice(0, 10);
        setIsImporting(true);
        try {
            const response = await importExternalCostsData(id, selectedCabinetSid, date, headers, rows);
            showToast(response.message, 'access');
            setIsImportModalOpen(false);
            await fetchTableDataRef.current?.();
        } catch (e: unknown) {
            showToast(e instanceof Error ? e.message : 'Ошибка импорта', 'error');
        } finally {
            setIsImporting(false);
        }
    };

    const handleDeleteConfirmed = async () => {
        const wsId = workspace?.id;
        if (!wsId) {
            showToast('Не удалось определить workspaceId', 'error');
            return;
        }
        setIsDeleting(true);
        try {
            for (const item of selectedItems) {
                await deleteExternalCost({
                    workspaceId: typeof wsId === 'string' ? Number(wsId) : wsId,
                    sid: String(item.sid),
                    nmId: Number(item.nmId || item.nm_id),
                    dateIntegration: String(item.dateIntegration),
                    source: String(item.source),
                    costs: Number(item.costs),
                    comment: String(item.comment ?? '')
                });
            }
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
    };

    const handleEditMode = () => {
        if (!selectedCabinetSid) {
            showToast('Выберите кабинет', 'error');
            return;
        }
        setEditMode(prev => !prev);
        setSelectedItems([]);
        if (!editMode) showToast('Вы в режиме редактирования!\n' +
            'Белые поля — можно менять, серые — только для просмотра.\n' +
            'Записи также можно удалить при необходимости.', 'info');
    }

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

    return (
        <LayoutTablePage>
            <HeaderTableControlPanel
                pageName="Внешние расходы"
                russianColumnsNames={russianColumnsNames}
                buttons={<>
                    <Button
                        variant={editMode ? 'primary' : 'outline'}
                        onClick={handleEditMode}
                        className="flex items-center gap-2"
                    >
                        <Edit2 size={16}/>
                        <span className="ml-2">
                        {editMode ? 'Выйти из режима редактирования' : 'Режим редактирования'}
                    </span>
                    </Button>
                    {editMode ? (
                        <>
                            <Button
                                variant="outline"
                                onClick={() => setIsAddModalOpen(true)}
                                className="flex items-center gap-2"
                            >
                                <Plus/> Добавить расход
                            </Button>
                            <Button
                                variant="ghost-danger"
                                onClick={handleDelete}
                                disabled={selectedItems.length === 0}
                                className="cursor-pointer max-w-36 flex items-center gap-2"
                            >
                                <Trash2 size={16}/>
                                Удалить {selectedItems.length}
                            </Button>
                        </>
                    ) : (
                        <>
                            <Button
                                variant="outline"
                                onClick={() => {
                                    if (!selectedCabinetSid) {
                                        showToast('Выберите кабинет', 'error');
                                        return;
                                    }
                                    setIsImportModalOpen(true);
                                }}>
                                <Download size={16}/>
                                Импорт данных
                            </Button>
                        </>
                    )}
                </>}
                selectedCabinetSid={selectedCabinetSid}
                setSelectedCabinetSid={(sid: string | number) => setSelectedCabinetSid(String(sid))}
                tableDataLength={data.length}
                columns={columns}
                hiddenColumns={hiddenColumns}
                handleColumnToggle={handleColumnToggle}
            />
            <ImportDataModal
                isOpen={isImportModalOpen}
                onClose={() => setIsImportModalOpen(false)}
                onImport={handleImportExternalCostsData}
                isImporting={isImporting}
                title="Импорт данных"
                excelTemplateUrl="/external_costs_example.xlsx"
                googleTemplateUrl="https://docs.google.com/spreadsheets/d/1fToVtTM2eMCMh_tY-DJLrX-_GoQj9V0WtR_M_S8ID9c/edit?gid=0#gid=0"
                acceptedFileTypes=".xlsx, .xls"
            />
            <Modal
                size="full"
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                title="Добавить внешний расход"
            >
                <div style={{ minWidth: 'fit-content' }}>
                    <div className="flex flex-row gap-4 p-4 items-end overflow-x-auto min-w-fit">
                        <Input
                            label="SKU"
                            value={addForm.nmId}
                            onChange={e => handleAddFormChange('nmId', e.target.value)}
                            required
                            className="w-40"
                        />
                        <Input
                            label="Источник"
                            value={addForm.source}
                            onChange={e => handleAddFormChange('source', e.target.value)}
                            required
                            className="w-40"
                        />
                        <Input
                            label="Дата поста/рилс"
                            type="date"
                            value={addForm.dateIntegration}
                            onChange={e => handleAddFormChange('dateIntegration', e.target.value)}
                            required
                            className="w-40"
                        />
                        <Input
                            label="Дата окончания"
                            type="date"
                            value={addForm.dateEnd}
                            onChange={e => handleAddFormChange('dateEnd', e.target.value)}
                            required
                            className="w-40"
                        />
                        <Input
                            label="Затраты"
                            type="number"
                            value={addForm.costs}
                            onChange={e => handleAddFormChange('costs', e.target.value)}
                            required
                            className="w-40"
                        />
                        <Input
                            label="Комментарий"
                            value={addForm.comment}
                            onChange={e => handleAddFormChange('comment', e.target.value)}
                            className="w-60"
                        />
                        <Button
                            onClick={handleAddSubmit}
                            disabled={isAdding}
                            className="h-10"
                        >
                            {isAdding ? <Spinner size="8" color="white"/> : 'Добавить'}
                        </Button>
                    </div>
                </div>
            </Modal>
            <ConfirmDeleteModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleDeleteConfirmed}
                isLoading={isDeleting}
                count={selectedItems.length}
            />
            <ReusableTable
                data={data}
                columns={columns}
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
                editMode={editMode}
                selectedItems={selectedItems}
                setSelectedItems={setSelectedItems}
                hiddenColumns={hiddenColumns}
                setHiddenColumns={setHiddenColumns}
                isTableLoading={isTableLoading}
                hasNetworkError={hasNetworkError}
                hasRateLimitError={hasRateLimitError}
                russianColumnsNames={russianColumnsNames}
                columnColors={columnColors}
                onRetry={() => {
                    setHasNetworkError(false);
                    fetchTableData();
                }}
            />
        </LayoutTablePage>
    );
}
