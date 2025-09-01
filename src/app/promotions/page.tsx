'use client';

import {ReusableTable} from "@/components/table/ReusableTable";
import React, {useState, useEffect, useCallback} from "react";
import Button from "@/shared/ui/button/Button";
import {useToast} from "@/hooks/ToastContext";
import {Edit2, Trash2, Plus} from "lucide-react";
import type {Row} from "@/components/table/types/types";
import LayoutTablePage from "@/shared/ui/layouts/LayoutTablePage";
import {HeaderTableControlPanel} from "@/components/table/HeaderTableControlPanel";
import {getPromotionData, createPromotionBySrid, createPromotionByDateNmId, deletePromotions, updatePromotions} from "@/api/api";
import {useParams} from "next/navigation";
import Spinner from "@/shared/ui/spinner/Spinner";
import {AddPromotionsModal} from "@/components/AddPromotionsModal";
import {PromotionData, AddPromotionsFormData} from "@/shared/types/types";
import {LocalChange} from "@/components/table/types/types";
import {russianColumnsNames} from "./table-configs/russianColumnsNames";
import {columnColors} from "./table-configs/columnColors";
import {hiddenColumns as hiddenColumnsConfig} from "@/app/promotions/table-configs/hiddenColumns";

const processApiData = (apiData: PromotionData[]) => {
    return apiData as unknown as Record<string, string | number | null>[];
};

interface resultAddPromotions {
    success: boolean;
    message: string;
    created: number;
}

type DistributionRow = ReturnType<typeof processApiData>[number];

export default function PromotionsPage() {
    const params = useParams();
    const {showToast} = useToast();
    const workspaceId = Number(params?.id);
    const [data, setData] = useState<DistributionRow[]>([]);
    const [originalData, setOriginalData] = useState<DistributionRow[]>([]);
    const [columns, setColumns] = useState<string[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [editMode, setEditMode] = useState(false);
    const [selectedItems, setSelectedItems] = useState<Row[]>([]);
    const [selectedCabinetSid, setSelectedCabinetSid] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [localChanges, setLocalChanges] = useState<LocalChange[]>([]);
    const [hiddenColumns, setHiddenColumns] = useState<Set<string>>(new Set(hiddenColumnsConfig));

    const fetchData = useCallback(async () => {
        if (!workspaceId || isNaN(workspaceId)) {
            setError('Неверный ID рабочего пространства');
            setIsLoading(false);
            return;
        }

        try {
            setIsLoading(true);
            setError(null);
            const apiData = await getPromotionData<PromotionData[]>(workspaceId);
            const processedData = processApiData(apiData);
            setData(processedData);
            setOriginalData(processedData);
            if (processedData.length > 0) {
                //TODO вынести в отдельный конфиг и чекнуть бэк
                const orderedColumns = [
                    'id',
                    'srid', 
                    'barcode', 
                    'vendorCode', 
                    'date', 
                    'nmId', 
                    'count', 
                    'priceWithSpp', 
                    'promosCosts', 
                    'comment', 
                    'contractor', 
                    'review', 
                    'cashback', 
                    'isReturned',
                    'spp',
                    'priceWithoutSpp', 
                    'sum', 
                    'promoTotalCost',
                    'workspaceId',
                    'sid',
                    'updatedAt',
                    'title',
                    'brand',
                    'subjectName'
                ];

                const allKeys = new Set<string>();
                processedData.forEach(item => {
                    Object.keys(item).forEach(key => allKeys.add(key));
                });

                const availableColumns = orderedColumns.filter(col => allKeys.has(col));

                const extraColumns = Array.from(allKeys).filter(key => !orderedColumns.includes(key));
                
                setColumns([...availableColumns, ...extraColumns]);
            } else {
                setColumns([]);
            }
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Ошибка загрузки данных';
            setError(errorMessage);
            setData([]);
            setOriginalData([]);
        } finally {
            setIsLoading(false);
        }
    }, [workspaceId]);

    useEffect(() => {
        if (workspaceId) {
            fetchData();
        }
    }, [workspaceId, fetchData]);

    const handleDelete = async () => {
        if (selectedItems.length === 0) {
            showToast('Нет записей для удаления', 'error');
            return;
        }

        try {
            setIsLoading(true);
            const ids = selectedItems.map(item => item.id as string).filter(Boolean);
            await deletePromotions(ids);
            await fetchData();
            setSelectedItems([]);
            showToast(`Успешно удалено ${selectedItems.length} записей`, 'access');
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Ошибка удаления';
            showToast(errorMessage, 'error');
        } finally {
            setIsLoading(false);
        }
    };

    const handleCancel = () => {
        setLocalChanges([]);
        setData(originalData);
        setSelectedItems([]);
        setEditMode(false);
        showToast('Изменения отменены', 'info');
    };

    //TODO вынести в отдельный конфиг
    // Список числовых полей для валидации
    const NUMERIC_FIELDS = [
        'count',
        'priceWithSpp', 
        'promosCosts',
        'spp',
        'priceWithoutSpp',
        'sum',
        'promoTotalCost'
    ];
    //TODO вынести в отдельный конфиг
    // Список булевых полей для валидации
    const BOOLEAN_FIELDS = [
        'review',
        'cashback',
        'isReturned'
    ];
    //TODO вынести в отдельный конфиг
    const sridEditableColumns = [
        'promosCosts',
        'comment',
        'contractor',
        'review',
        'cashback'
    ];
    //TODO вынести в отдельный конфиг
    const skuEditableColumns = [
        'count',
        'priceWithSpp',
        'promosCosts',
        'comment',
        'contractor',
        'review',
        'cashback'
    ];

    const validateNumericField = (column: string, value: string | number | boolean | null): { isValid: boolean; errorMessage?: string } => {
        if (!NUMERIC_FIELDS.includes(column)) {
            return { isValid: true };
        }

        if (value === '' || value === null || value === undefined) {
            return { isValid: true };
        }

        const numValue = typeof value === 'number' ? value : parseFloat(String(value));
        if (isNaN(numValue)) {
            return { 
                isValid: false, 
                errorMessage: `Поле "${column}" должно содержать только числа` 
            };
        }

        if (numValue < 0) {
            return { 
                isValid: false, 
                errorMessage: `Поле "${column}" не может быть отрицательным` 
            };
        }

        return { isValid: true };
    };

    const validateBooleanField = (column: string, value: string | number | boolean | null): { isValid: boolean; errorMessage?: string } => {
        if (!BOOLEAN_FIELDS.includes(column)) {
            return { isValid: true };
        }

        if (value === '' || value === null || value === undefined) {
            return { isValid: true };
        }

        if (value !== 'Да' && value !== 'Нет') {
            return { 
                isValid: false, 
                errorMessage: `Поле "${column}" может быть только "Да" или "Нет"` 
            };
        }

        return { isValid: true };
    };

    const handleSave = async () => {
        if (localChanges.length === 0) {
            showToast('Нет изменений для сохранения', 'info');
            return;
        }

        try {
            setIsLoading(true);
            for (const change of localChanges) {
                for (const [key, value] of Object.entries(change)) {
                    if (key === 'id') continue;

                    const numericValidation = validateNumericField(key, value);
                    if (!numericValidation.isValid) {
                        showToast('Невалидное значение', 'error');
                        setIsLoading(false);
                        return;
                    }

                   const booleanValidation = validateBooleanField(key, value);
                    if (!booleanValidation.isValid) {
                        showToast('Невалидное значение', 'error');
                        setIsLoading(false);
                        return;
                    }
                }
            }

            const apiChanges = localChanges.map(change => {
                const apiChange: { id: string; [key: string]: string | number | boolean | null } = { id: change.id };
                
                Object.entries(change).forEach(([key, value]) => {
                    if (key === 'id') return;

                    if (key === 'review' || key === 'cashback' || key === 'isReturned') {
                        apiChange[key] = value === 'Да' || value === true;
                    } else if (key === 'count' || key === 'priceWithSpp' || key === 'promosCosts' || 
                               key === 'spp' || key === 'priceWithoutSpp' || key === 'sum' || 
                               key === 'promoTotalCost') {
                        apiChange[key] = typeof value === 'string' ? parseFloat(value) || 0 : Number(value) || 0;
                    } else {
                        apiChange[key] = value;
                    }
                });
                return apiChange;
            });

            await updatePromotions(apiChanges);
            await fetchData();
            setLocalChanges([]);
            setEditMode(false);
            setSelectedItems([]);
            showToast(`Успешно сохранено ${localChanges.length} изменений`, 'access');
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Ошибка при сохранении изменений';
            showToast(errorMessage, 'error');
        } finally {
            setIsLoading(false);
        }
    };

    const handleAddPromotions = async (newData: AddPromotionsFormData[]): Promise<void> => {
        try {
            setIsLoading(true);
            
            for (const item of newData) {
                if (item._inputMode === 'srid' && item.srid) {
                    if (!selectedCabinetSid) {
                        showToast('Пожалуйста, выберите кабинет', 'error');
                        return;
                    }
                    
                    const promotionData = {
                        promosCosts: item.promosCosts ? parseFloat(item.promosCosts) : undefined,
                        comment: item.comment,
                        contractor: item.contractor,
                        review: item.review,
                        cashback: item.cashback
                    };
                    
                    const result: resultAddPromotions = await createPromotionBySrid(workspaceId, item.srid, selectedCabinetSid, promotionData);

                    if (result.created === 0) {
                        showToast(result.message, 'warning');
                    } else {
                        showToast(result.message, 'access');
                    }
                } else if (item._inputMode === 'sku' && item.sku && item.date) {
                    if (!selectedCabinetSid) {
                        showToast('Пожалуйста, выберите кабинет', 'error');
                        return;
                    }

                    const promotionData = {
                        workspaceId: workspaceId.toString(),
                        sid: selectedCabinetSid,
                        date: item.date,
                        nmId: item.sku,
                        count: item.count ? parseInt(item.count) || 1 : 1,
                        priceWithSpp: item.priceWithSpp ? parseFloat(item.priceWithSpp) || 0 : 0,
                        promosCosts: item.promosCosts ? parseFloat(item.promosCosts) || 0 : 0,
                        comment: item.comment || '',
                        contractor: item.contractor || '',
                        review: item.review || false,
                        cashback: item.cashback || false
                    };

                    try {
                        const result: resultAddPromotions = await createPromotionByDateNmId([promotionData]);
                        showToast(result.message, 'access');
                    } catch (apiError) {
                        const errorMessage = apiError instanceof Error ? apiError.message : 'Ошибка при добавлении раздачи';
                        showToast(errorMessage, 'error');
                        throw apiError;
                    }
                }
            }
            await fetchData();
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Ошибка добавления раздач';
            showToast(errorMessage, 'error');
            throw err;
        } finally {
            setIsLoading(false);
        }
    };

    const openAddPromotionsModal = () => {
        setIsAddModalOpen(true);
    };

    const hasSrid = (row: Row): boolean => {
        const srid = row.srid;
        return typeof srid === 'string' && srid.trim() !== '';
    };

    const getConditionalCellColor = (column: string, row: Row): string => {
        if (hasSrid(row)) {
            return sridEditableColumns.includes(column)
                ? 'bg-white'
                : 'bg-gray-100';
        } else {
            return skuEditableColumns.includes(column)
                ? 'bg-white'
                : 'bg-gray-100';
        }
    };

    const canEditCell = (column: string, row: Row): boolean => {

        if (hasSrid(row)) {
            return sridEditableColumns.includes(column);
        } else {
            return skuEditableColumns.includes(column);
        }
    };

    if (isLoading) {
        return (
            <LayoutTablePage>
                <div className="flex items-center justify-center h-64">
                    <Spinner size="8" color="blue-500"/>
                </div>
            </LayoutTablePage>
        );
    }

    if (error) {
        return (
            <LayoutTablePage>
                <div className="flex items-center justify-center h-64">
                    <div className="text-center">
                        <p className="text-red-500 mb-4">{error}</p>
                        <Button onClick={fetchData} variant="outline">
                            Попробовать снова
                        </Button>
                    </div>
                </div>
            </LayoutTablePage>
        );
    }

    return (
        <LayoutTablePage>
            <HeaderTableControlPanel
                pageName="Раздачи"
                russianColumnsNames={russianColumnsNames}
                buttons={<>
                    <Button
                        variant="primary"
                        onClick={openAddPromotionsModal}
                        className="flex items-center gap-2"
                    >
                        <Plus size={16}/>
                        Добавить записи
                    </Button>
                    <Button
                        variant={editMode ? 'primary' : 'outline'}
                        onClick={() => setEditMode(e => !e)}
                        className="flex items-center gap-2"
                    >
                        <Edit2 size={16}/>
                        <span className="ml-2">
                                {editMode ? 'Выйти из режима редактирования' : 'Режим редактирования'}
                            </span>
                    </Button>
                    {editMode && (
                        <>
                            <Button
                                variant="ghost-danger"
                                onClick={handleDelete}
                                disabled={selectedItems.length === 0}
                                className="cursor-pointer max-w-36 flex items-center gap-2"
                            >
                                <Trash2 size={16}/>
                                Удалить {selectedItems.length}
                            </Button>
                            <Button
                                variant="primary"
                                onClick={handleSave}
                                className="flex items-center gap-2"
                            >
                                Сохранить
                            </Button>
                            <Button
                                variant="outline"
                                onClick={handleCancel}
                                className="flex items-center gap-2"
                            >
                                Отмена
                            </Button>
                        </>)}
                </>}
                selectedCabinetSid={selectedCabinetSid}
                setSelectedCabinetSid={(sid: string | number) => setSelectedCabinetSid(String(sid))}
                tableDataLength={data.length}
            />
            <ReusableTable
                data={data}
                columns={columns}
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
                editMode={editMode}
                selectedItems={selectedItems}
                setSelectedItems={setSelectedItems}
                onLocalChangesChange={setLocalChanges}
                getConditionalCellColor={getConditionalCellColor}
                canEditCell={canEditCell}
                isTableLoading={isLoading}
                hasNetworkError={!!error}
                onRetry={fetchData}
                onCancelEdit={handleCancel}
                russianColumnsNames={russianColumnsNames}
                columnColors={columnColors}
                hiddenColumns={hiddenColumns}
                setHiddenColumns={setHiddenColumns}
            />
            <AddPromotionsModal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                onAdd={handleAddPromotions}
            />
        </LayoutTablePage>
    );
}
