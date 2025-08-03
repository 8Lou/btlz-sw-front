'use client';

import React, {useState} from 'react';
import data from '@/mocks/checkListData.json';
import {ReusableTable} from "@/components/table/ReusableTable";
import {Select} from "@/shared/ui/select/Select";
import {SelectPeriod} from "@/shared/ui/select-period/SelectPeriod";
import {useAuthRedirect} from '@/hooks/useAuthRedirect';
import Spinner from "@/shared/ui/spinner/Spinner";
import {toggleColumnsConfig} from "@/components/table/configs/toggleColumnsConfig";
import LayoutTablePage from "@/shared/ui/layouts/LayoutTablePage";
import {HeaderTableControlPanel} from "@/components/table/HeaderTableControlPanel";

export default function Page() {
    const [columns] = useState<string[]>(Object.keys(data[0]));
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedProduct, setSelectedProduct] = useState<string>('all');
    const [dateRange, setDateRange] = useState({from: '', to: ''});
    const {isAuth, isLoading} = useAuthRedirect();
    const [selectedCabinetSid, setSelectedCabinetSid] = useState<string>('');

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Spinner size="8" color="blue-500"/>
            </div>
        );
    }

    if (!isAuth) return null;

    return (
        <LayoutTablePage>
            <HeaderTableControlPanel
                pageName="Чек-лист"
                buttons={<>
                    <Select
                        variant="outline"
                        value={selectedProduct}
                        onChange={(val) => setSelectedProduct(val)}
                        options={["101", "102"]}
                        placeholder="Выберите товар"
                        renderOption={(id) => id === "all" ? "Все товары" : `Товар ${id}`}
                    />
                    <SelectPeriod
                        variant="outline"
                        value={dateRange}
                        onChange={(range) => {
                            setDateRange(range);
                            setCurrentPage(1);
                        }}
                    />
                </>}
                selectedCabinetSid={selectedCabinetSid}
                setSelectedCabinetSid={setSelectedCabinetSid}
                tableDataLength={data.length}
                columns={columns}
                // hiddenColumns={hiddenColumns}
                // handleColumnToggle={handleColumnToggle}
            />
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
                }}
            />
        </LayoutTablePage>
    );
}
