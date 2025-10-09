'use client';

import React, {useState, useEffect} from "react";
import Link from 'next/link';
import {motion, AnimatePresence} from 'framer-motion';
import {routes} from "@/routes/routes";
import {useParams, usePathname} from "next/navigation";
import NextIcon from "../../public/images/icons/NextIcon";
import PrevIcon from "../../public/images/icons/PrevIcon";
import Logo10X from "../../public/images/icons/Logo10X";
import ChecklistIcon from "../../public/images/icons/ChecklistIcon";
import RNPIcon from "../../public/images/icons/RNPIcon";
import UnitIcon from "../../public/images/icons/UnitIcon";
import PromotionsIcon from "../../public/images/icons/PromotionsIcon";
import OPIUIcon from "../../public/images/icons/OPIUIcon";
import FinReportSKUIcon from "../../public/images/icons/FinReportSKUIcon";
import JamIcon from "../../public/images/icons/JamIcon";
import StockIcon from "../../public/images/icons/StockIcon";
import TelegramReportIcon from "../../public/images/icons/TelegramReportIcon";
import PlanningIcon from "../../public/images/icons/PlanningIcon";
import ExternalCostsIcon from "../../public/images/icons/ExternalCostsIcon";
import TgIcon from "../../public/images/icons/TgIcon";
import ChatIcon from "../../public/images/icons/ChatIcon";

export default function Sidebar() {
    const params = useParams();
    const pathname = usePathname();
    const id = params?.id as string;
    const [isCollapsed, setIsCollapsed] = useState(false);

    useEffect(() => {
        const event = new CustomEvent('sidebarToggle', {
            detail: { isCollapsed }
        });
        window.dispatchEvent(event);
    }, [isCollapsed]);

    if (!id) {
        return null;
    }

    const isActiveRoute = (href: string) => {
        if (!href) return false;
        return pathname === href;
    };

    const items = [
        {href: routes.SPACE_RNP(id), label: 'РНП', icon: RNPIcon},
        {href: routes.SPACE_SALES_FUNNEL(id), label: 'Чек-лист', icon: ChecklistIcon},
        {href: '', label: 'Сводный чек-лист', icon: ChecklistIcon},
        {href: routes.SPACE_UNIT(id), label: 'Unit', icon: UnitIcon},
        {href: routes.SPACE_PROMOTIONS(id), label: 'Раздачи', icon: PromotionsIcon},
        {href: '', label: 'ОпиУ', icon: OPIUIcon},
        {href: '', label: 'Фин отчет SKU', icon: FinReportSKUIcon},
        {href: '', label: 'Джем', icon: JamIcon},
        {href: '', label: 'Акции', icon: StockIcon},
        {href: '', label: 'Отчет Telegram', icon: TelegramReportIcon},
        {href: '', label: 'Планирование', icon: PlanningIcon},
        {href: routes.SPACE_EXTERNAL_COSTS(id), label: 'Внешние расходы', icon: ExternalCostsIcon},
    ];

    return (
        <motion.aside
            animate={{width: isCollapsed ? 64 : 280}}
            transition={{duration: 0.3, ease: "easeInOut"}}
            className="z-70 h-full bg-white border-r-1 border-[#DBDFE9] flex flex-col p-3 overflow-hidden"
        >
            <motion.div 
                className="flex items-center gap-[10px] mt-3"
                animate={{
                    justifyContent: isCollapsed ? "center" : "flex-start",
                    marginLeft: isCollapsed ? 0 : 12,
                    marginRight: isCollapsed ? 0 : 12,
                    marginBottom: isCollapsed ? 25 : 20
                }}
                transition={{duration: 0.3, ease: "easeInOut"}}
            >
                <motion.div
                    animate={{
                        width: isCollapsed ? 44 : 59,
                        height: isCollapsed ? 18 : 24
                    }}
                    transition={{duration: 0.3, ease: "easeInOut"}}
                >
                    <Logo10X width={isCollapsed ? 44 : 59} height={isCollapsed ? 18 : 24}/>
                </motion.div>
                <AnimatePresence mode="wait">
                    {!isCollapsed && (
                        <motion.div
                            key="logo-text"
                            initial={{opacity: 0, x: -10}}
                            animate={{opacity: 1, x: 0}}
                            exit={{opacity: 0, x: -10}}
                            transition={{
                                duration: 0.25,
                                delay: isCollapsed ? 0 : 0.1,
                                ease: "easeInOut"
                            }}
                            className="max-w-[163px] text-xs/3.5 text-[#4B5675]"
                        >
                            Автоматизированная система аналитики
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>

            <nav className="space-y-1 mb-64">
                {items.map(({href, label, icon: Icon}, index) => {
                    const isActive = isActiveRoute(href);
                    return (
                        <motion.div
                            key={`${href}-${index}-${label}`}
                            initial={false}
                            animate={{
                                justifyContent: isCollapsed ? "center" : "flex-start"
                            }}
                            transition={{
                                duration: 0.3, 
                                ease: "easeInOut", 
                                delay: isCollapsed ? 0 : index * 0.02
                            }}
                        >
                            <Link
                                href={href}
                                className={`flex items-center p-3 text-[#252F4A] transition rounded-lg ${
                                    isActive ? 'font-medium bg-[#F9F9F9]' : 'font-normal'
                                }`}
                            >
                                <div className="flex-shrink-0">
                                    <Icon color={isActive ? "#000" : "#99A1B7"}/>
                                </div>
                                <AnimatePresence mode="wait">
                                    {!isCollapsed && (
                                        <motion.span
                                            key={`nav-${label}`}
                                            initial={{opacity: 0, x: -10}}
                                            animate={{opacity: 1, x: 0}}
                                            exit={{opacity: 0, x: -10}}
                                            transition={{
                                                duration: 0.2,
                                                delay: isCollapsed ? 0 : 0.1 + (index * 0.02),
                                                ease: "easeInOut"
                                            }}
                                            className="ml-3 text-base overflow-hidden whitespace-nowrap"
                                        >
                                            {label}
                                        </motion.span>
                                    )}
                                </AnimatePresence>
                            </Link>
                        </motion.div>
                    );
                })}
            </nav>
            <div className="space-y-[10px] my-[10px]">
                <motion.div
                    animate={{
                        justifyContent: isCollapsed ? "center" : "flex-start"
                    }}
                    transition={{
                        duration: 0.3, 
                        ease: "easeInOut",
                        delay: isCollapsed ? 0 : 0
                    }}
                >
                    <Link href="" className="flex p-3 gap-3 bg-[#0E84E30D] border-[#0E84E31A] rounded-lg">
                        <TgIcon/>
                        <AnimatePresence mode="wait">
                            {!isCollapsed && (
                                <motion.div
                                    key="tg-channel"
                                    initial={{opacity: 0, x: -10}}
                                    animate={{opacity: 1, x: 0}}
                                    exit={{opacity: 0, x: -10}}
                                    transition={{
                                        duration: 0.2,
                                        delay: isCollapsed ? 0 : 0.1,
                                        ease: "easeInOut"
                                    }}
                                >
                                    <div className="text-sm text-[#252F4A]">
                                        Канал основателя
                                    </div>
                                    <div className="max-w-[200px] text-[10px] text-[#78829D]">
                                        Все меняется 1 днём на ВБ. То СПП 10%, следующий день резко 35%...
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </Link>
                </motion.div>
                <motion.div
                    animate={{
                        justifyContent: isCollapsed ? "center" : "flex-start"
                    }}
                    transition={{
                        duration: 0.3, 
                        ease: "easeInOut",
                        delay: isCollapsed ? 0 : 0
                    }}
                >
                    <Link href="" className="flex p-3 gap-3 bg-[#762ADA0D] border-[#762ADA1A] rounded-lg">
                        <ChatIcon/>
                        <AnimatePresence mode="wait">
                            {!isCollapsed && (
                                <motion.div
                                    key="chat-channel"
                                    initial={{opacity: 0, x: -10}}
                                    animate={{opacity: 1, x: 0}}
                                    exit={{opacity: 0, x: -10}}
                                    transition={{
                                        duration: 0.2,
                                        delay: isCollapsed ? 0 : 0.1,
                                        ease: "easeInOut"
                                    }}
                                >
                                    <div className="text-sm text-[#252F4A]">
                                        Канал основателя
                                    </div>
                                    <div className="max-w-[200px] text-[10px] text-[#78829D]">
                                        Все меняется 1 днём на ВБ. То СПП 10%, следующий день резко 35%...
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </Link>
                </motion.div>
            </div>
            <motion.div
                className="cursor-pointer flex gap-4 text-base text-[#252F4A] items-center p-3"
                animate={{
                    justifyContent: isCollapsed ? "center" : "flex-start"
                }}
                transition={{
                    duration: 0.3, 
                    ease: "easeInOut",
                    delay: isCollapsed ? 0 : 0
                }}
                onClick={() => setIsCollapsed(!isCollapsed)}
            >
                <motion.div
                    animate={{rotate: isCollapsed ? 180 : 0}}
                    transition={{
                        duration: 0.3, 
                        ease: "easeInOut",
                        delay: isCollapsed ? 0 : 0
                    }}
                >
                    {isCollapsed ? <PrevIcon/> : <NextIcon/>}
                </motion.div>
                <AnimatePresence mode="wait">
                    {!isCollapsed && (
                        <motion.span
                            key="collapse-text"
                            initial={{opacity: 0, x: -10}}
                            animate={{opacity: 1, x: 0}}
                            exit={{opacity: 0, x: -10}}
                            transition={{
                                duration: 0.2,
                                delay: isCollapsed ? 0 : 0.1,
                                ease: "easeInOut"
                            }}
                        >
                            Свернуть меню
                        </motion.span>
                    )}
                </AnimatePresence>
            </motion.div>
        </motion.aside>
    );
}
