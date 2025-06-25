'use client';

import { useState } from 'react';
import data from '@/mocks/checkListData.json';
import {ReusableTable} from "@/components/ReusableTable";
import {Select} from "@/shared/ui/select/Select";
import {SelectPeriod} from "@/shared/ui/select-period/SelectPeriod";
import { useAuthRedirect } from '@/hooks/useAuthRedirect';
import Spinner from "@/shared/ui/spinner/Spinner";
import Sidebar from "@/components/Sidebar";

export default function ChecklistTable() {
    const [columns] = useState<string[]>(Object.keys(data[0]));
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedProduct, setSelectedProduct] = useState<string>('all');
    const [dateRange, setDateRange] = useState({ from: '', to: '' });
    const { isAuth, isLoading } = useAuthRedirect();

    // TODO вынести конфиг
    const toggleColumnsConfig = [
        {
            column: 'open_card_count', // Над какой колонкой генерируем кнопку скрытия
            hideColumns: ['open_card_count', 'open_card_dynamic', 'organic_percent', 'avg_position'] // Колонки, которые будут скрываться при нажатии на кнопку
        },
    ];

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Spinner size="6" color="blue-500" />
            </div>
        );
    }

    if (!isAuth) return null;

    return (
        <>
            <Sidebar />
            <div className="p-4 ml-11 mt-20">
                <div className="flex flex-col gap-4 mb-4">
                    <h1 className="text-2xl ml-9 font-semibold">Чек-лист</h1>
                    <div className="flex gap-4 ml-9 items-center">
                        <Select
                            value={selectedProduct}
                            onChange={(val) => setSelectedProduct(val)}
                            options={["all", "101", "102"]}
                            placeholder="Выберите товар"
                            renderOption={(id) => id === "all" ? "Все товары" : `Товар ${id}`}
                        />
                        <SelectPeriod
                            value={dateRange}
                            onChange={(range) => {
                                setDateRange(range);
                                setCurrentPage(1);
                            }}
                        />
                    </div>
                </div>
                <ReusableTable
                    data={data}
                    columns={columns}
                    currentPage={currentPage}
                    setCurrentPage={setCurrentPage}
                    selectedProduct={selectedProduct}
                    dateRange={dateRange}
                    toggleColumns={toggleColumnsConfig}
                    onCellEdit={(rowIndex, column, value) => {
                        console.log(`Изменено значение в строке ${rowIndex}, колонке ${column}: ${value}`);
                        // TODO: Добавить обработку изменений
                    }}
                />
            </div>
        </>
    );
}
