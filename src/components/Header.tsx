'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import { useRouteVisibility } from '@/hooks/useRouteVisibility';
import { routes } from '@/routes/routes';
import {useAuth} from "@/contexts/AuthContext";

export default function Header() {
    const router = useRouter();
    const showSidebar = useRouteVisibility(['/dashboard/settings', routes.SALES_FUNNEL, routes.UNIT]);
    const { isAuth, logout } = useAuth();

    const handleLogout = () => {
        logout();
        router.push(routes.HOME);
    };

    return (
        <>
            {showSidebar && <Sidebar />}
            <header className="fixed z-30 top-0 w-full bg-white shadow-md">
                <div className="max-w-[1000px] mx-auto px-4 py-4 flex justify-between items-center">
                    <Link href={routes.HOME} className="text-xl font-semibold text-gray-800">
                        10X
                    </Link>
                    <nav className="space-x-4 sm:flex">
                        <Link href={routes.HOME} className="text-gray-600 hover:text-blue-500 transition">
                            Главная
                        </Link>
                        <Link href={routes.DASHBOARD} className="text-gray-600 hover:text-blue-500 transition">
                            Панель управления
                        </Link>
                    </nav>
                    {isAuth ? (
                        <button onClick={handleLogout} className="cursor-pointer text-gray-600 hover:text-blue-500 transition">
                            Выйти
                        </button>
                    ) : (
                        <Link href={routes.LOGIN} className="text-gray-600 hover:text-blue-500 transition">
                            Войти
                        </Link>
                    )}
                </div>
            </header>
        </>
    );
}
