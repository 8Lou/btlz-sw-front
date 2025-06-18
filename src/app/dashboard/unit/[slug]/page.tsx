'use client';

import data from "@/mocks/unitData.json";
import {ReusableTable} from "@/components/ReusableTable";
import {useState} from "react";
import { useAuthRedirect } from '@/hooks/useAuthRedirect';
import Spinner from "@/shared/ui/spinner/Spinner";
import { useParams } from 'next/navigation';
import Sidebar from '@/components/Sidebar';

export default function UnitTable() {
    const params = useParams();
    const slug = params?.slug as string;
    const [columns] = useState<string[]>(Object.keys(data[0]));
    const [currentPage, setCurrentPage] = useState(1);
    const { isAuth, isLoading } = useAuthRedirect();

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Spinner />
            </div>
        );
    }

    if (!isAuth) return null;

    if (!slug) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                {/*TODO подумать над сообщением*/}
                <p className="text-red-500">Space SLUG is required</p>
            </div>
        );
    }

    return (
        <>
            <Sidebar />
            <div className="p-4 ml-11 mt-20">
                <div className="flex flex-col gap-4 mb-4">
                    <h1 className="text-2xl ml-9 font-semibold">UNIT</h1>
                </div>
                <ReusableTable 
                    data={data} 
                    columns={columns} 
                    currentPage={currentPage}
                    setCurrentPage={setCurrentPage}
                    onCellEdit={(rowIndex, column, value) => {
                        console.log(`Изменено значение в строке ${rowIndex}, колонке ${column}: ${value}`);
                        // TODO: Добавить обработку изменений
                    }}
                />
            </div>
        </>
    )
}
