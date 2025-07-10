'use client';

import {ReusableTable} from "@/components/ReusableTable";
import React, {useState} from "react";
import Button from "@/shared/ui/button/Button";
import {Select} from "@/shared/ui/select/Select";
import {useToast} from "@/hooks/ToastContext";
import {Edit2, Trash2, Download} from "lucide-react";
import Sidebar from "@/components/Sidebar";
import type { RowData } from "@/components/table/types/types";

const MOCK_COLUMNS = [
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
    'Выполнени кешбэк',
    'Возврат',
    'СПП',
    'Цена без СПП за шт',
    'Итого сумма',
    'Итого затраты'
];

const MOCK_DATA = [
    {
        srid: '10001',
        'Баркод': '200000000001',
        'Артикул': 'A-001',
        'Дата': '2024-06-01',
        'SKU': 'SKU-001',
        'Кол-во': 10,
        'Цена с СПП за 1 шт': 1200,
        'Затраты': 500,
        'Комментарий': 'Комментарий 1',
        'Подрядчик': 'Поставщик 1',
        'Отзыв': 'Хорошо',
        'Выполнени кешбэк': 100,
        'Возврат': 0,
        'СПП': 10,
        'Цена без СПП за шт': 1300,
        'Итого сумма': 12000,
        'Итого затраты': 5000
    },
    {
        srid: '10002',
        'Баркод': '200000000002',
        'Артикул': 'A-002',
        'Дата': '2024-06-02',
        'SKU': 'SKU-002',
        'Кол-во': 5,
        'Цена с СПП за 1 шт': 1500,
        'Затраты': 700,
        'Комментарий': 'Комментарий 2',
        'Подрядчик': 'Поставщик 2',
        'Отзыв': 'Отлично',
        'Выполнени кешбэк': 200,
        'Возврат': 1,
        'СПП': 12,
        'Цена без СПП за шт': 1600,
        'Итого сумма': 7500,
        'Итого затраты': 3500
    },
    {
        srid: '10003',
        'Баркод': '200000000003',
        'Артикул': 'A-003',
        'Дата': '2024-06-03',
        'SKU': 'SKU-003',
        'Кол-во': 8,
        'Цена с СПП за 1 шт': 1100,
        'Затраты': 400,
        'Комментарий': 'Комментарий 3',
        'Подрядчик': 'Поставщик 3',
        'Отзыв': 'Средне',
        'Выполнени кешбэк': 150,
        'Возврат': 0,
        'СПП': 8,
        'Цена без СПП за шт': 1200,
        'Итого сумма': 8800,
        'Итого затраты': 3200
    },
    {
        srid: '10004',
        'Баркод': '200000000004',
        'Артикул': 'A-004',
        'Дата': '2024-06-04',
        'SKU': 'SKU-004',
        'Кол-во': 12,
        'Цена с СПП за 1 шт': 1400,
        'Затраты': 600,
        'Комментарий': 'Комментарий 4',
        'Подрядчик': 'Поставщик 4',
        'Отзыв': 'Плохо',
        'Выполнени кешбэк': 120,
        'Возврат': 2,
        'СПП': 15,
        'Цена без СПП за шт': 1500,
        'Итого сумма': 16800,
        'Итого затраты': 7200
    },
    {
        srid: '10005',
        'Баркод': '200000000005',
        'Артикул': 'A-005',
        'Дата': '2024-06-05',
        'SKU': 'SKU-005',
        'Кол-во': 7,
        'Цена с СПП за 1 шт': 1250,
        'Затраты': 550,
        'Комментарий': 'Комментарий 5',
        'Подрядчик': 'Поставщик 5',
        'Отзыв': 'Отлично',
        'Выполнени кешбэк': 180,
        'Возврат': 1,
        'СПП': 11,
        'Цена без СПП за шт': 1350,
        'Итого сумма': 8750,
        'Итого затраты': 3850
    }
];

const CABINETS = [
    { sid: 'cab1', name: 'Кабинет 1' },
    { sid: 'cab2', name: 'Кабинет 2' },
    { sid: 'cab3', name: 'Кабинет 3' },
];

type DistributionRow = typeof MOCK_DATA[number];

export default function DistributionsTable() {
    const [data, setData] = useState<DistributionRow[]>(MOCK_DATA);
    const [originalData, setOriginalData] = useState<DistributionRow[]>(MOCK_DATA);
    const [currentPage, setCurrentPage] = useState(1);
    const [editMode, setEditMode] = useState(false);
    const [selectedItems, setSelectedItems] = useState<RowData[]>([]);
    const [selectedCabinetSid, setSelectedCabinetSid] = useState('');
    const { showToast } = useToast();

    const handleDelete = () => {
        setData(prev => prev.filter(row => !selectedItems.includes(row)));
        setSelectedItems([]);
        showToast('Удалено', 'info');
    };

    const handleCancel = () => {
        setData(originalData);
        setSelectedItems([]);
        setEditMode(false);
        showToast('Изменения отменены', 'info');
    };

    const handleSave = () => {
        setOriginalData(data);
        setEditMode(false);
        setSelectedItems([]);
        showToast('Изменения сохранены', 'access');
    };

    const handleImport = () => {
        showToast('Импорт данных (макет)', 'info');
    };

    const handleCellDateChange = (rowIdx: number, col: string, value: string) => {
        setData(prev => prev.map((row, idx) => idx === rowIdx ? { ...row, [col]: value } : row));
    };

    return (
        <>
            <Sidebar/>
            <div className="p-4 ml-11 mt-20">
                    <div className="flex items-center gap-1">
                    <h1 className="text-2xl mx-4 font-semibold">Раздачи</h1>
                    <span className="text-gray-500">Название пространства</span>
                    </div>
                <div className="m-4 flex gap-4 justify-start items-center">
                        <div>
                            <Select
                                variant="outline"
                                value={selectedCabinetSid}
                            onChange={setSelectedCabinetSid}
                            options={CABINETS.map(c => c.sid)}
                            renderOption={sid => CABINETS.find(c => c.sid === sid)?.name || sid}
                                placeholder="Выберите кабинет"
                            />
                        </div>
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
                    {editMode ? (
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
                        </>
                    ) : (
                        <>
                            <Button
                                variant="outline"
                                onClick={handleImport}
                                className="flex items-center gap-2"
                            >
                                <Download size={16}/>
                                Импорт данных
                            </Button>
                            {/*<Button*/}
                            {/*    variant="outline"*/}
                            {/*    onClick={handleFilter}*/}
                            {/*    className="flex items-center gap-2"*/}
                            {/*>*/}
                            {/*    <Filter size={16}/>*/}
                            {/*    Фильтр колонок*/}
                            {/*</Button>*/}
                        </>
                    )}
                        </div>
                        <ReusableTable
                    data={data}
                    columns={MOCK_COLUMNS}
                            currentPage={currentPage}
                            setCurrentPage={setCurrentPage}
                            editMode={editMode}
                            selectedItems={selectedItems}
                            setSelectedItems={setSelectedItems}
                    onCellDateChange={handleCellDateChange}
                />
            </div>
        </>
    );
}
