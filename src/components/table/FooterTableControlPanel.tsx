import Button from "@/shared/ui/button/Button";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";

interface FooterTableControlPanelProps {
    getSelectedCellsSum: () => { sum: number; count: number; average: number };
    currentPage: number;
    setCurrentPage: (page: (prev: number) => number) => void;
    totalPages: number;
    startIndex: number;
    endIndex: number;
    sortedDataLength: number;
}

export const FooterTableControlPanel = ({
    getSelectedCellsSum,
    currentPage,
    setCurrentPage,
    totalPages,
    startIndex,
    endIndex,
    sortedDataLength
}: FooterTableControlPanelProps) => {
    const [collapsed, setCollapsed] = useState(true);

    const shouldShowFooterForShortTable = (recordCount: number, screenHeight: number): boolean => {
        const recordsPerScreen = recordCount / (screenHeight / 100);

        // HD 1280×720, WXGA 1366×768, Full HD 1920×1080, WQHD 2560×1440, UWQHD 3100×1440, 4K 3840×2160, 8K 7680×4320
        
        if (recordsPerScreen <= 0.3) {
            return true;
        } else if (recordsPerScreen <= 1.4 && screenHeight <= 1080 && screenHeight > 800) {
            return true;
        } else if (recordsPerScreen <= 1.5 && screenHeight <= 1080 && screenHeight > 800) {
            return true;
        } else if (recordsPerScreen <= 1.3 && screenHeight > 1080) {
            return true;
        } else if (recordsPerScreen <= 1.3 && screenHeight <= 768) {
            return true;
        } else if (recordsPerScreen <= 1.2 && screenHeight <= 800) {
            return true;
        } else if (recordsPerScreen <= 1.5 && screenHeight <= 720) {
            return true;
        } else if (recordsPerScreen <= 2.0 && screenHeight <= 600) {
            return true;
        }
        
        return false;
    };

        useEffect(() => {
        const handleScroll = () => {
            const scrollY = window.scrollY;
            const windowHeight = window.innerHeight;
            const documentHeight = document.documentElement.scrollHeight;

            const distanceFromBottom = documentHeight - (scrollY + windowHeight);
            
            if (sortedDataLength === 0) {
                setCollapsed(true);
                return;
            }
            
            const shouldShowForShort = shouldShowFooterForShortTable(sortedDataLength, windowHeight);
            const canScroll = documentHeight > windowHeight;
            if (shouldShowForShort && !canScroll) {
                setCollapsed(false);
            } else if (shouldShowForShort && canScroll && distanceFromBottom < 50) {
                setCollapsed(false);
            } else if (distanceFromBottom < 50 && scrollY > 0) {
                setCollapsed(false);
            } else {
                setCollapsed(true);
            }
        };
        handleScroll();
        
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <motion.div
            className="fixed z-20 bottom-20 left-0 right-0"
            initial={false}
            animate={collapsed ? { y: 100, opacity: 0 } : { y: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
        >
            <div className="mx-6 bg-white rounded-lg shadow-lg border border-gray-100">
                <div className="p-4">
                    <div className="flex justify-end mb-4">
                        <div className="bg-gray-100 rounded px-4 py-2 text-sm text-gray-700 shadow inline-block">
                            Сумма: <span className="font-bold">{getSelectedCellsSum().sum.toFixed(2)}</span> |
                            Среднее: <span className="font-bold">{getSelectedCellsSum().average.toFixed(2)}</span> |
                            Количество: <span className="font-bold">{getSelectedCellsSum().count}</span>
                        </div>
                    </div>
                    <div className="flex items-center justify-between">
                        <div className="flex gap-2 items-center">
                            <Button
                                variant="outline"
                                onClick={() => setCurrentPage((prev: number) => Math.max(prev - 1, 1))}
                                disabled={currentPage === 1}
                                className={currentPage === 1 ? "opacity-50 cursor-not-allowed" : ""}
                            >
                                Назад
                            </Button>
                            <span className="px-3 py-1">
                                Страница {currentPage} из {totalPages}
                            </span>
                            <Button
                                variant="outline"
                                onClick={() => setCurrentPage((prev: number) => Math.min(prev + 1, totalPages))}
                                disabled={currentPage === totalPages}
                                className={currentPage === totalPages ? "opacity-50 cursor-not-allowed" : ""}
                            >
                                Вперед
                            </Button>
                        </div>
                        <div className="text-sm text-gray-700">
                            Показано {startIndex + 1}-{Math.min(endIndex, sortedDataLength)} из {sortedDataLength} записей
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};