'use client';

import {useState} from 'react';
import Link from 'next/link';
import {ChevronLeft, ChevronRight, FunnelPlus, ScanBarcode, Settings, TrendingUp, BanknoteArrowUp} from 'lucide-react';
import {motion, AnimatePresence} from 'framer-motion';
import {routes} from "@/routes/routes";
import {useParams} from "next/navigation";

export default function Sidebar() {
    const params = useParams();
    const slug = params?.slug as string;

    const [expanded, setExpanded] = useState(false);
    
    if (!slug) {
        return null;
    }

    const items = [
        {href: routes.SPACE_UNIT(slug), label: 'UNIT', icon: ScanBarcode},
        {href: routes.SPACE_DISTRIBUTIONS(slug), label: 'Раздачи', icon: TrendingUp},
        {href: routes.SPACE_EXTERNAL_COSTS(slug), label: 'Внешние расходы', icon: BanknoteArrowUp},
        {href: routes.SPACE_SALES_FUNNEL(slug), label: 'Чек-лист', icon: FunnelPlus},
    ];

    return (
        <motion.aside
            animate={{width: expanded ? 200 : 60}}
            transition={{duration: 0.25}}
            className="fixed z-50 h-screen bg-white shadow-lg top-0 left-0 overflow-hidden flex flex-col"
        >
            <div className="flex justify-end p-3">
                <button
                    onClick={() => setExpanded(!expanded)}
                    className="cursor-pointer p-2 rounded-md text-gray-500 hover:text-blue-500 hover:bg-gray-100 transition"
                    aria-label="Toggle Sidebar"
                >
                    {expanded ? <ChevronLeft size={20}/> : <ChevronRight size={20}/>}
                </button>
            </div>
            <nav className="flex flex-col mt-4 space-y-1 flex-grow">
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
                            {expanded && (
                                <motion.span
                                    initial={{opacity: 0, width: 0}}
                                    animate={{opacity: 1, width: 'auto'}}
                                    exit={{opacity: 0, width: 0}}
                                    transition={{duration: 0.2}}
                                    className="ml-3 text-sm overflow-hidden whitespace-nowrap"
                                >
                                    {label}
                                </motion.span>
                            )}
                        </AnimatePresence>
                    </Link>
                ))}
            </nav>

            <nav className="mt-4">
                <Link
                    href={routes.SPACE_SETTINGS(slug)}
                    className="flex items-center px-4 py-2 text-gray-500 hover:text-blue-500 hover:bg-gray-100 transition"
                >
                    <div className="mx-1 flex-shrink-0">
                        <Settings size={20}/>
                    </div>
                    <AnimatePresence initial={false}>
                        {expanded && (
                            <motion.span
                                initial={{opacity: 0, width: 0}}
                                animate={{opacity: 1, width: 'auto'}}
                                exit={{opacity: 0, width: 0}}
                                transition={{duration: 0.2}}
                                className="ml-3 text-sm overflow-hidden whitespace-nowrap"
                            >
                                Настройки
                            </motion.span>
                        )}
                    </AnimatePresence>
                </Link>
            </nav>
        </motion.aside>
    );
}
