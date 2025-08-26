'use client';

import React, { forwardRef } from "react";
import Link from 'next/link';
import {FunnelPlus, ScanBarcode, Settings, TrendingUp, BanknoteArrowUp} from 'lucide-react';
import {motion, AnimatePresence} from 'framer-motion';
import {routes} from "@/routes/routes";
import {useParams} from "next/navigation";

interface SidebarProps {
    setOpenSidebar: (open: boolean) => void;
}

const Sidebar = forwardRef(function Sidebar(props: SidebarProps, ref: React.Ref<HTMLDivElement>) {
    const params = useParams();
    const id = params?.id as string;

    if (!id) {
        return null;
    }

    const items = [
        {href: routes.SPACE_UNIT(id), label: 'UNIT', icon: ScanBarcode},
        {href: routes.SPACE_PROMOTIONS(id), label: 'Раздачи', icon: TrendingUp},
        {href: routes.SPACE_EXTERNAL_COSTS(id), label: 'Внешние расходы', icon: BanknoteArrowUp},
        {href: routes.SPACE_SALES_FUNNEL(id), label: 'Чек-лист', icon: FunnelPlus},
    ];

    return (
        <motion.aside
            initial={{ width: 0, opacity: 0, x: -40 }}
            animate={{ width: 220, opacity: 1, x: 0 }}
            exit={{ width: 0, opacity: 0, x: -40 }}
            transition={{ duration: 0.25 }}
            className="fixed z-30 h-screen bg-white shadow-lg top-0 left-0 overflow-hidden flex flex-col"
            ref={ref}
        >
            <nav className="flex flex-col mt-28 space-y-1 flex-grow">
                {items.map(({href, label, icon: Icon}) => (
                    <Link
                        key={href}
                        href={href}
                        className="flex items-center px-4 py-2 text-gray-500 hover:text-blue-500 hover:bg-gray-100 transition"
                    >
                        <div className="mx-1 flex-shrink-0">
                            <Icon size={20}/>
                        </div>
                        <AnimatePresence initial={false}>
                            <motion.span
                                initial={{opacity: 0, width: 0}}
                                animate={{opacity: 1, width: 'auto'}}
                                exit={{opacity: 0, width: 0}}
                                transition={{duration: 0.2}}
                                className="ml-3 text-base font-bold overflow-hidden whitespace-nowrap"
                                onClick={() => props.setOpenSidebar(false)}
                            >
                                {label}
                            </motion.span>
                        </AnimatePresence>
                    </Link>
                ))}
            </nav>

            <nav className="mt-4">
                <Link
                    href={routes.SPACE_SETTINGS(id)}
                    className="flex items-center px-4 py-2 text-gray-500 hover:text-blue-500 hover:bg-gray-100 transition"
                >
                    <div className="mx-1 flex-shrink-0">
                        <Settings size={20}/>
                    </div>
                    <AnimatePresence initial={false}>
                        <motion.span
                            initial={{opacity: 0, width: 0}}
                            animate={{opacity: 1, width: 'auto'}}
                            exit={{opacity: 0, width: 0}}
                            transition={{duration: 0.2}}
                            className="ml-3 text-sm overflow-hidden whitespace-nowrap"
                            onClick={() => props.setOpenSidebar(false)}
                        >
                            Настройки
                        </motion.span>
                    </AnimatePresence>
                </Link>
            </nav>
        </motion.aside>
    );
});

export default Sidebar;
