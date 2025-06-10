'use client';

import Link from 'next/link';
import {useRouter} from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import {useRouteVisibility} from '@/hooks/useRouteVisibility';
import {routes} from '@/routes/routes';
import {useAuth} from "@/contexts/AuthContext";
import {LogOut} from 'lucide-react';
import {useState, useRef, useEffect} from 'react';
import Button from "@/shared/ui/button/Button";
import {Select} from "@/shared/ui/select/Select";
import {logout} from "@/api/api";
import {ResponseMessage} from "@/types/auth";
import {useToast} from "@/hooks/ToastContext";

const getInitials = (name: string) => {
    return name
        .split(' ')
        .map(word => word[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
};

export default function Header() {
    const router = useRouter();
    const showSidebar = useRouteVisibility(['/dashboard/settings', routes.SALES_FUNNEL, routes.UNIT]);
    const {isAuth, setLogout, user} = useAuth();
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [selectedSpace, setSelectedSpace] = useState<string>('Пространство 1');
    const dropdownRef = useRef<HTMLDivElement>(null);
    const {showToast} = useToast()

    const handleLogout = () => {
        logout<ResponseMessage>()
            .then((response) => {
                setLogout()
                showToast(response?.message, 'info');
                router.push(routes.HOME);
            })
            .catch((error) => console.error(error))
        setIsDropdownOpen(false);
    };

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsDropdownOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <>
            {showSidebar && <Sidebar/>}
            <header className="fixed z-30 top-0 w-full bg-white shadow-md">
                <div className="max-w-[1200px] mx-auto px-4 py-4 flex justify-between items-center">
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
                    <div className="cursor-pointer flex items-center justify-between text-gray-400 transition">
                        {isAuth ? (
                            <>
                                {showSidebar &&
                                    <Select
                                        value={selectedSpace}
                                        onChange={(val) => setSelectedSpace(val)}
                                        options={["Пространство 1", "Пространство 2", "Пространство 3"]}
                                        placeholder="Пространство 1"
                                    />}
                                <div className="relative flex items-center gap-5" ref={dropdownRef}>
                                    {/*<div className="hover:text-blue-500">*/}
                                    {/*    <Bell/>*/}
                                    {/*</div>*/}
                                    <button
                                        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                        className="flex items-center gap-2 hover:opacity-80 transition"
                                    >
                                        <div
                                            className="cursor-pointer w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-semibold">
                                            {getInitials(user?.name || 'User')}
                                        </div>
                                    </button>
                                    {isDropdownOpen && (
                                        <div
                                            className="absolute right-0 top-12 mt-2 w-48 bg-white rounded-lg shadow-lg p-2 z-50">
                                            <div className="px-4 py-2">
                                                <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                                                <p className="text-xs text-gray-500">{user?.email}</p>
                                            </div>
                                            <Button
                                                variant="ghost-danger"
                                                onClick={handleLogout}
                                            >
                                                <LogOut size={16}/>
                                                Выйти
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            </>
                        ) : (
                            <Link href={routes.LOGIN} className="text-gray-600 hover:text-blue-500 transition">
                                Войти
                            </Link>
                        )}
                    </div>
                </div>
            </header>
        </>
    );
}
