'use client';

import Link from 'next/link';
import Sidebar from "@/components/Sidebar";
import {useRouteVisibility} from "@/hooks/useRouteVisibility";
import {routes} from "@/routes/routes";

export default function Header() {
    const showSidebar = useRouteVisibility(routes.DASHBOARD);
    return (
        <>
            {showSidebar && <Sidebar/>}
            <header className="fixed z-30 top-0 w-full bg-white shadow-md">
                <div className="max-w-[1000px] mx-auto px-4 py-4 flex justify-between items-center">
                    <Link href="/" className="text-xl font-semibold text-gray-800">
                        10X
                    </Link>
                    <nav className="space-x-4 sm:flex">
                        <Link href="/" className="text-gray-600 hover:text-blue-500 transition">
                            Главная
                        </Link>
                        <Link href="/dashboard" className="text-gray-600 hover:text-blue-500 transition">
                            Панель управления
                        </Link>
                    </nav>
                    <Link href="/login" className="text-gray-600 hover:text-blue-500 transition">
                        Войти
                    </Link>
                </div>
            </header>
        </>

    );
}
