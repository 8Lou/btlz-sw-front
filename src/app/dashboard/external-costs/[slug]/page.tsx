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
    'Артикул продавца',
    'SKU',
    'Источник',
    'Дата поста/рилс',
    'Дата окончания',
    'Затраты',
    'Комментарий',
];

const MOCK_DATA = [
    {
        'Артикул продавца': 'Черный купальник',
        'SKU': '123456789',
        'Источник': 'Instagram',
        'Дата поста/рилс': '2023-10-01',
        'Дата окончания': '2023-10-15',
        'Затраты': '1500 руб.',
        'Комментарий': 'Промо-акция на купальники',
    },
    {
        'Артикул продавца': 'Белая футболка',
        'SKU': '987654321',
        'Источник': 'VK',
        'Дата поста/рилс': '2023-10-05',
        'Дата окончания': '2023-10-20',
        'Затраты': '800 руб.',
        'Комментарий': 'Распродажа остатков',
    },
    {
        'Артикул продавца': 'Синие джинсы',
        'SKU': '456789123',
        'Источник': 'Facebook',
        'Дата поста/рилс': '2023-10-10',
        'Дата окончания': '2023-10-25',
        'Затраты': '2000 руб.',
        'Комментарий': 'Новинка сезона',
    }
];

const CABINETS = [
    { sid: 'cab1', name: 'Кабинет 1' },
    { sid: 'cab2', name: 'Кабинет 2' },
    { sid: 'cab3', name: 'Кабинет 3' },
];

type ExternalCostsRow = typeof MOCK_DATA[number];

export default function ExternalCostsTable() {
    const [data, setData] = useState<ExternalCostsRow[]>(MOCK_DATA);
    const [originalData, setOriginalData] = useState<ExternalCostsRow[]>(MOCK_DATA);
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

    return (
        <>
            <Sidebar/>
            <div className="p-4 ml-11 mt-20">
                <div className="flex items-center gap-1">
                    <h1 className="text-2xl mx-4 font-semibold">Внешние расходы</h1>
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
                />
            </div>
        </>
    );
}
