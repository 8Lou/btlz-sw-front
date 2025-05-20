'use client';

import data from "@/mocks/unitData.json";
import {ReusableTable} from "@/components/ReusableTable";
import {useState} from "react";
import {useRouter} from "next/navigation";
import {useAuth} from "@/contexts/AuthContext";
import {routes} from "@/routes/routes";
import { useAuthRedirect } from '@/hooks/useAuthRedirect';
import Spinner from "@/shared/ui/spinner/Spinner";

export default function UnitTable() {
    const [columns] = useState<string[]>(Object.keys(data[0]));
    const [currentPage, setCurrentPage] = useState(1);
    const router = useRouter();
    const { isAuth, isLoading } = useAuthRedirect();

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Spinner />
            </div>
        );
    }

    if (!isAuth) return null;

    return (
        <div className="p-4 ml-11 mt-20">
            <div className="flex flex-col gap-4 mb-4">
                <h1 className="text-2xl ml-9 font-semibold">UNIT</h1>
            </div>
            <ReusableTable 
                data={data} 
                columns={columns} 
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
            />
        </div>
    )
}
