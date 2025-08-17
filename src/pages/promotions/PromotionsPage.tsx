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
import {russianColumnsNames} from "@/pages/promotions/table-configs/russianColumnsNames";
import {columnColors} from "@/pages/promotions/table-configs/columnColors";

const mapApiDataToTableData = (apiData: PromotionData[]) => {
    return apiData.map(item => {
        let formattedDate = '';
        if (item.date) {
            try {
                if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/.test(item.date)) {
                    const date = new Date(item.date);
                    if (!isNaN(date.getTime())) {
                        formattedDate = date.toISOString().slice(0, 10);
                    } else {
                        formattedDate = item.date.slice(0, 10);
                    }
                } else {
                    const date = new Date(item.date);
                    if (!isNaN(date.getTime())) {
                        formattedDate = date.toISOString().slice(0, 10);
                    } else {
                        formattedDate = item.date.slice(0, 10);
                    }
                }
            } catch {
                formattedDate = item.date.slice(0, 10);
            }
        }

        // Создаем объект с русскими названиями колонок
        const mappedItem: Record<string, string | number | null> = {
            id: item.id, // Добавляем ID для удаления
        };

        // Маппим все поля из API в русские названия
        Object.entries(COLUMN_MAPPING).forEach(([russianColumn, englishField]) => {
            if (englishField === 'date') {
                mappedItem[russianColumn] = formattedDate;
            } else if (englishField === 'review' || englishField === 'cashback' || englishField === 'isReturned') {
                // Булевые поля
                const value = item[englishField as keyof PromotionData];
                const boolValue: string = Boolean(value) ? 'Да' : 'Нет';
                mappedItem[russianColumn] = boolValue;
            } else if (englishField === 'count' || englishField === 'priceWithSpp' || englishField === 'promosCosts' || 
                       englishField === 'spp' || englishField === 'priceWithoutSpp' || englishField === 'sum' || 
                       englishField === 'promoTotalCost') {
                // Числовые поля
                const value = item[englishField as keyof PromotionData];
                mappedItem[russianColumn] = typeof value === 'number' ? value : parseFloat(value as string) || 0;
            } else {
                // Строковые поля
                const value = item[englishField as keyof PromotionData];
                mappedItem[russianColumn] = String(value || '');
            }
        });

        return mappedItem;
    });
};

interface resultAddPromotions {
    success: boolean;
    message: string;
    created: number;
}

//TODO вынести в отдельный конфиг
// Маппинг русских названий колонок в английские названия полей API
const COLUMN_MAPPING: Record<string, string> = {
    'srid': 'srid',
    'Баркод': 'barcode',
    'Артикул': 'vendorCode',
    'Дата': 'date',
    'SKU': 'nmId',
    'Кол-во': 'count',
    'Цена с СПП за 1 шт': 'priceWithSpp',
    'Затраты': 'promosCosts',
    'Комментарий': 'comment',
    'Подрядчик': 'contractor',
    'Отзыв': 'review',
    'Выплачен кешбэк': 'cashback',
    'Возврат': 'isReturned',
    'СПП': 'spp',
    'Цена без СПП за шт': 'priceWithoutSpp',
    'Итого сумма': 'sum',
    'Итого затраты': 'promoTotalCost'
};

//TODO вынести в отдельный конфиг
const COLUMNS = [
    'srid',
    'Баркод',
    'Артикул',
    'Дата',
    'SKU',
    'Кол-во',
    'Цена с СПП за 1 шт',
    'Затраты',
    'Комментарий',
    'Подрядчик',
    'Отзыв',
    'Выплачен кешбэк',
    'Возврат',
    'СПП',
    'Цена без СПП за шт',
    'Итого сумма',
    'Итого затраты'
];

type DistributionRow = ReturnType<typeof mapApiDataToTableData>[number];


export default function PromotionsPage() {
    const params = useParams();
    const {showToast} = useToast();
    const workspaceId = Number(params?.id);
    const [data, setData] = useState<DistributionRow[]>([]);
    const [originalData, setOriginalData] = useState<DistributionRow[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [editMode, setEditMode] = useState(false);
    const [selectedItems, setSelectedItems] = useState<Row[]>([]);
    const [selectedCabinetSid, setSelectedCabinetSid] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [localChanges, setLocalChanges] = useState<LocalChange[]>([]);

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
            const mappedData = mapApiDataToTableData(apiData);
            setData(mappedData);
            setOriginalData(mappedData);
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

    // Функция валидации числовых полей
    const validateNumericField = (column: string, value: string | number | boolean | null): { isValid: boolean; errorMessage?: string } => {
        if (!NUMERIC_FIELDS.includes(column)) {
            return { isValid: true };
        }

        // Разрешаем пустую строку, null, undefined
        if (value === '' || value === null || value === undefined) {
            return { isValid: true };
        }

        // Проверяем, что значение является числом
        const numValue = typeof value === 'number' ? value : parseFloat(String(value));
        if (isNaN(numValue)) {
            return { 
                isValid: false, 
                errorMessage: `Поле "${column}" должно содержать только числа` 
            };
        }

        // Проверяем, что значение не отрицательное
        if (numValue < 0) {
            return { 
                isValid: false, 
                errorMessage: `Поле "${column}" не может быть отрицательным` 
            };
        }

        return { isValid: true };
    };

    // Функция валидации булевых полей
    const validateBooleanField = (column: string, value: string | number | boolean | null): { isValid: boolean; errorMessage?: string } => {
        if (!BOOLEAN_FIELDS.includes(column)) {
            return { isValid: true };
        }

        // Разрешаем пустую строку, null, undefined
        if (value === '' || value === null || value === undefined) {
            return { isValid: true };
        }

        // Проверяем, что значение является "Да" или "Нет"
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
            
            console.log('=== Сохранение изменений ===');
            console.log('localChanges:', localChanges);
            
            // Валидируем все изменения перед отправкой
            for (const change of localChanges) {
                for (const [key, value] of Object.entries(change)) {
                    if (key === 'id') continue;
                    
                    // Получаем английское название поля из маппинга
                    const apiField = COLUMN_MAPPING[key];
                    if (!apiField) continue;
                    
                    // Валидируем числовые поля
                    const numericValidation = validateNumericField(apiField, value);
                    if (!numericValidation.isValid) {
                        showToast('Невалидное значение', 'error');
                        setIsLoading(false);
                        return;
                    }

                    // Валидируем булевые поля
                    const booleanValidation = validateBooleanField(apiField, value);
                    if (!booleanValidation.isValid) {
                        showToast('Невалидное значение', 'error');
                        setIsLoading(false);
                        return;
                    }
                }
            }
            
            // Преобразуем русские названия полей в английские для API
            const apiChanges = localChanges.map(change => {
                const apiChange: { id: string; [key: string]: string | number | boolean | null } = { id: change.id };
                
                Object.entries(change).forEach(([key, value]) => {
                    if (key === 'id') return; // ID уже добавлен
                    
                    // Получаем английское название поля из маппинга
                    const apiField = COLUMN_MAPPING[key];
                    if (!apiField) {
                        console.warn(`Неизвестное поле: ${key}`);
                        return;
                    }
                    
                    // Обработка специальных полей
                    if (apiField === 'review' || apiField === 'cashback' || apiField === 'isReturned') {
                        // Преобразуем 'Да'/'Нет' в boolean
                        apiChange[apiField] = value === 'Да' || value === true;
                    } else if (apiField === 'count' || apiField === 'priceWithSpp' || apiField === 'promosCosts' || 
                               apiField === 'spp' || apiField === 'priceWithoutSpp' || apiField === 'sum' || 
                               apiField === 'promoTotalCost') {
                        // Преобразуем в число
                        apiChange[apiField] = typeof value === 'string' ? parseFloat(value) || 0 : Number(value) || 0;
                    } else {
                        // Остальные поля как есть
                        apiChange[apiField] = value;
                    }
                });

                console.log('Преобразовано изменение:', change, 'в:', apiChange);
                return apiChange;
            });

            console.log('Отправляем на сервер:', apiChanges);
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
                    // Для режима SRID
                    if (!selectedCabinetSid) {
                        showToast('Пожалуйста, выберите кабинет', 'error');
                        return;
                    }
                    
                    // Подготавливаем данные для отправки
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
                    // Для режима SKU и даты - используем новый API
                    if (!selectedCabinetSid) {
                        showToast('Пожалуйста, выберите кабинет', 'error');
                        return;
                    }

                    // Подготавливаем данные для нового API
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
            await fetchData(); // Refresh data after successful addition
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Ошибка добавления раздач';
            showToast(errorMessage, 'error');
            throw err; // Re-throw to be handled by the modal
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

    // Функция для условного подкрашивания ячеек в зависимости от наличия SRID
    const getConditionalCellColor = (column: string, row: Row): string => {
        const sridEditableColumns = [
            'Затраты',
            'Комментарий',
            'Подрядчик',
            'Отзыв',
            'Выплачен кешбэк'
        ];

        const skuEditableColumns = [
            'Кол-во',
            'Цена с СПП за 1 шт',
            'Затраты',
            'Комментарий',
            'Подрядчик',
            'Отзыв',
            'Выплачен кешбэк'
        ];

        if (hasSrid(row)) {
            // Запись с SRID
            return sridEditableColumns.includes(column)
                ? 'bg-white'
                : 'bg-gray-100';
        } else {
            // Запись без SRID
            return skuEditableColumns.includes(column)
                ? 'bg-white'
                : 'bg-gray-100';
        }
    };

    // Функция для определения возможности редактирования ячейки
    const canEditCell = (column: string, row: Row): boolean => {
        const sridEditableColumns = [
            'Затраты',
            'Комментарий',
            'Подрядчик',
            'Отзыв',
            'Выплачен кешбэк'
        ];

        const skuEditableColumns = [
            'Кол-во',
            'Цена с СПП за 1 шт',
            'Затраты',
            'Комментарий',
            'Подрядчик',
            'Отзыв',
            'Выплачен кешбэк'
        ];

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
                columns={COLUMNS}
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
            />
            <AddPromotionsModal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                onAdd={handleAddPromotions}
            />
        </LayoutTablePage>
    );
}
