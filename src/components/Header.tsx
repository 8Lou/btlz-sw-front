'use client';

import Link from 'next/link';
import {useRouter, usePathname} from 'next/navigation';
import {routes} from '@/routes/routes';
import {useAuth} from "@/contexts/AuthContext";
import {useState, useRef, useEffect} from 'react';
import Button from "@/shared/ui/button/Button";
import {logout} from "@/api/api";
import {ResponseMessage} from "@/shared/types/types";
import {useToast} from "@/hooks/ToastContext";
import { motion } from "framer-motion";
import SettingsIcon from "../../public/images/icons/SettingsIcon";
import SupportIcon from "../../public/images/icons/SupportIcon";
import TariffIcon from "../../public/images/icons/TariffIcon";
import MyTokensIcon from "../../public/images/icons/MyTokensIcon";
import MyProfileIcon from "../../public/images/icons/MyProfileIcon";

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
    const pathname = usePathname();
    const {isAuth, setLogout, user} = useAuth();
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const {showToast} = useToast()
    const workspaceId = String(user?.workspaceIds?.[0]);

    const handleLogout = () => {
        logout<ResponseMessage>()
            .then((response) => {
                setLogout()
                showToast(response?.message, 'info');
                router.push(routes.LOGIN);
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

    useEffect(() => {
        setIsDropdownOpen(false);
    }, [pathname]);

    const dropdownTabs = [
        { name: 'Мои токены', href: '', icon: MyTokensIcon, dateEnd: '20.09.2025' },
        { name: 'Мой профиль', href: '', icon: MyProfileIcon },
        { name: 'Мои настройки', href: routes.SPACE_SETTINGS(workspaceId), icon: SettingsIcon },
    ];

    return (
        <>
            <motion.header
                className="absolute z-70 top-0 right-0"
                initial={false}
                transition={{ type: "spring", stiffness: 200, damping: 30 }}
            >
                <div className="relative mx-auto pr-[19px] py-[21px] flex gap-5 justify-end items-center">
                    <SupportIcon className="cursor-pointer" />
                    <Link href={routes.SPACE_SETTINGS(workspaceId)}>
                        <SettingsIcon />
                    </Link>
                            <div className="flex items-center justify-between transition">
                                {isAuth && (
                                    <>
                                        <div className="flex items-center gap-5" ref={dropdownRef}>
                                            <button
                                                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                                className="flex items-center gap-2 transition"
                                            >
                                                <div
                                                    className="relative cursor-pointer w-7.5 h-7.5 rounded-full bg-[#F8F3FF] text-[#5911B7] flex items-center justify-center text-base border border-[#5911B7]">
                                                    {getInitials(user?.name || 'User')}
                                                </div>
                                            </button>
                                            {isDropdownOpen && (
                                                <div className="absolute w-[320px] right-4 top-14  bg-white rounded-xl border border-[#DBDFE9] z-50">
                                                    <div className="flex gap-4 p-5 border-b border-[#F1F1F4]">
                                                        <div
                                                            className="relative cursor-pointer w-14 h-14 rounded-full bg-[#F8F3FF] text-[#5911B7] flex items-center justify-center text-2xl border-2 border-[#5911B7]">
                                                            {getInitials(user?.name || 'User')}
                                                        </div>
                                                        <div>
                                                            <div className="text-[#056EE9] bg-[#EFF6FF] border border-[#1B84FF33] rounded-sm text-[10px] w-fit px-[3px]">
                                                                Администратор
                                                            </div>
                                                            <p className="mt-1 text-base/5 font-normal text-[#071437]">{user?.name}</p>
                                                            <p className="text-xs/4 text-[#4B5675]">{user?.email}</p>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center pl-[22px] py-[22px] gap-3 border-b border-[#F1F1F4]">
                                                        <TariffIcon/>
                                                        <div>
                                                            <div className="flex items-center gap-1 text-base/5">
                                                                <div>
                                                                    Тариф
                                                                </div>
                                                                <div>
                                                                    “{"Профессиональный"}”
                                                                </div>
                                                            </div>
                                                            <div className="flex items-center gap-1 text-sm/4 text-[#99A1B7]">
                                                                до 20.09.2025
                                                                <span className="text-[#F8285A]">(5 дней)</span>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="flex flex-col p-2.5">
                                                        {dropdownTabs.map((tab) => (
                                                            <Link key={tab.name} href={tab.href} className="flex items-center gap-3 p-3" onClick={() => setIsDropdownOpen(false)}>
                                                                {tab.icon && <tab.icon />}
                                                                <div>
                                                                    <div className="flex items-center gap-1 text-base/5">
                                                                        <div>
                                                                            {tab.name}
                                                                        </div>
                                                                    </div>
                                                                    {tab.dateEnd && <div
                                                                        className="flex items-center gap-1 text-sm/4 text-[#99A1B7]">
                                                                        до {tab.dateEnd}
                                                                    </div>}
                                                                </div>
                                                            </Link>
                                                        ))}
                                                    </div>

                                                    <div className="border-t border-[#F1F1F4]">
                                                        <Button
                                                            onClick={handleLogout}
                                                            variant="outline"
                                                            className="mt-2.5 mb-5 mx-5 w-[280px]"
                                                            size="md"
                                                        >
                                                            Выйти
                                                        </Button>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </>
                                )}
                            </div>
                </div>
            </motion.header>
        </>
    );
}
