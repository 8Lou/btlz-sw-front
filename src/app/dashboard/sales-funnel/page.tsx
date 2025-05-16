'use client';

import { useState } from 'react';
import data from '@/mocks/checkListData.json';
import {ReusableTable} from "@/components/ReusableTable";
import {Select} from "@/shared/ui/select/Select";
import {SelectPeriod} from "@/shared/ui/select-period/SelectPeriod";
import {useRouter} from "next/navigation";
import {useAuth} from "@/contexts/AuthContext";
import {routes} from "@/routes/routes";

export default function ChecklistTable() {
    const [columns] = useState<string[]>(Object.keys(data[0]));
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedProduct, setSelectedProduct] = useState<string>('all');
    const [dateRange, setDateRange] = useState({ from: '', to: '' });
    const router = useRouter();
    const { isAuth } = useAuth();

    if (!isAuth) return router.push(routes.LOGIN)

    return (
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
            <ReusableTable data={data} columns={columns} currentPage={currentPage} setCurrentPage={setCurrentPage} selectedProduct={selectedProduct} dateRange={dateRange}/>
        </div>
    );
}
