'use client'
import {useRouter} from "next/navigation";
import {routes} from "@/routes/routes";
import {useAuth} from "@/contexts/AuthContext";

export default function DashboardPage() {
    const router = useRouter();
    const { isAuth } = useAuth();

    if (!isAuth) return router.push(routes.LOGIN)

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
                <h1 className="text-2xl font-semibold text-gray-800 mb-6 text-center">
                    Панель управления
                </h1>
                <p className="text-gray-600 mb-4 text-center">
                   10X - CRM система для маркетплейсов
                </p>
            </div>
        </div>
    )
}
