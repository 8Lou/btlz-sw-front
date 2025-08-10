'use client';

import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {routes} from '@/routes/routes';
import {useAuth} from "@/contexts/AuthContext";
import {LogOut, Menu, X, ArrowUp} from 'lucide-react';
import {useState, useRef, useEffect} from 'react';
import Button from "@/shared/ui/button/Button";
import {logout} from "@/api/api";
import {ResponseMessage} from "@/shared/types/types";
import {useToast} from "@/hooks/ToastContext";
import Sidebar from "@/components/Sidebar";
import { motion, AnimatePresence } from "framer-motion";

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
    const {isAuth, setLogout, user} = useAuth();
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [openSidebar, setOpenSidebar] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const {showToast} = useToast()
    const workspaceId = String(user?.workspaceIds?.[0]);

    const sidebarRef = useRef<HTMLDivElement>(null);
    const [collapsed, setCollapsed] = useState(false);

    useEffect(() => {
        if (!openSidebar) return;
        function handleClickOutside(event: MouseEvent) {
            if (sidebarRef.current && !sidebarRef.current.contains(event.target as Node)) {
                setOpenSidebar(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [openSidebar]);

    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 200) setCollapsed(true);
            else setCollapsed(false);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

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

    return (
        <>
            <AnimatePresence>
                {openSidebar && (
                    <Sidebar ref={sidebarRef} setOpenSidebar={setOpenSidebar} key="sidebar" />
                )}
            </AnimatePresence>
            <motion.header
                className="fixed z-30 top-0 w-full bg-white shadow-md"
                initial={false}
                animate={collapsed ? { height: 48, y: -40, opacity: 0.8 } : { height: 72, y: 0, opacity: 1 }}
                transition={{ type: "spring", stiffness: 200, damping: 30 }}
            >
                <div className="relative mx-auto px-4 py-4 flex justify-between items-center h-full">
                    <div className="flex gap-4">
                                <button className="cursor-pointer">
                                  <motion.div
                                    initial={false}
                                    animate={{ rotate: openSidebar ? 180 : 0 }}
                                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                                    className="flex items-center"
                                  >
                                    <AnimatePresence mode="wait" initial={false}>
                                      {!openSidebar ? (
                                        <motion.span
                                          key="menu"
                                          initial={{ opacity: 0, rotate: -90, scale: 0.7 }}
                                          animate={{ opacity: 1, rotate: 0, scale: 1 }}
                                          exit={{ opacity: 0, rotate: 90, scale: 0.7 }}
                                          transition={{ duration: 0.2 }}
                                          onClick={() => setOpenSidebar(true)}
                                        >
                                          <Menu />
                                        </motion.span>
                                      ) : (
                                        <motion.span
                                          key="close"
                                          initial={{ opacity: 0, rotate: 90, scale: 0.7 }}
                                          animate={{ opacity: 1, rotate: 0, scale: 1 }}
                                          exit={{ opacity: 0, rotate: -90, scale: 0.7 }}
                                          transition={{ duration: 0.2 }}
                                          onClick={() => setOpenSidebar(false)}
                                        >
                                          <X />
                                        </motion.span>
                                      )}
                                    </AnimatePresence>
                                  </motion.div>
                                </button>
                                <Link href={routes.HOME} className="text-xl font-semibold text-gray-800">
                                    10X
                                </Link>
                            </div>
                    <nav className="space-x-4 sm:flex">
                                <Link href={routes.HOME} className="text-gray-600 hover:text-blue-500 transition">
                                    Главная
                                </Link>
                            </nav>
                    <div className="cursor-pointer flex items-center justify-between text-gray-400 transition">
                                {isAuth ? (
                                    <>
                                        {/*{showSidebar &&*/}
                                        {/*    <Select*/}
                                        {/*        value={selectedSpace}*/}
                                        {/*        onChange={(val) => setSelectedSpace(val)}*/}
                                        {/*        options={["Пространство 1", "Пространство 2", "Пространство 3"]}*/}
                                        {/*        placeholder="Пространство 1"*/}
                                        {/*    />}*/}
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
                                                    {user?.hasCabinets && <Link href={routes.SPACE_SETTINGS(workspaceId)}>
                                                        <Button
                                                            variant="ghost">
                                                            Настройки
                                                        </Button>
                                                    </Link>}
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
            </motion.header>
            <AnimatePresence>
                {collapsed && (
                    <motion.button
                        key="scrollToTop"
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 40 }}
                        transition={{ type: "spring", stiffness: 300, damping: 20 }}
                        className="cursor-pointer fixed right-4 bottom-4 z-50 bg-blue-500 text-white rounded-full shadow-lg p-3 hover:bg-blue-600 transition"
                        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                        aria-label="Наверх"
                    >
                        <ArrowUp size={16} />
                    </motion.button>
                )}
            </AnimatePresence>
        </>
    );
}
