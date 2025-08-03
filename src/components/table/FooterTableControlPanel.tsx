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
    const [collapsed, setCollapsed] = useState(true); // Начинаем со скрытого состояния
    const [isInitialized, setIsInitialized] = useState(false); // Флаг инициализации

        useEffect(() => {
        const handleScroll = () => {
            const scrollY = window.scrollY;
            const windowHeight = window.innerHeight;
            const documentHeight = document.documentElement.scrollHeight;
            
            // НАСТРОЙКА: Измените значение 50 на нужное количество пикселей
            // для регулировки насколько далеко от низа экрана показывать футер
            const distanceFromBottom = documentHeight - (scrollY + windowHeight);
            
            console.log(distanceFromBottom)
            
            // Не показываем футер до первого скролла
            if (!isInitialized) {
                setIsInitialized(true);
                return;
            }
            
            if (distanceFromBottom < 50) {
                setCollapsed(false);
            } else {
                setCollapsed(true);
            }
        };
        
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, [isInitialized]);

    return (
        <motion.div
            // НАСТРОЙКА: Измените z-20 на нужное значение для регулировки слоя
            // НАСТРОЙКА: Измените bottom-0 на top-0 если нужно прикрепить к верху
            className="fixed z-20 bottom-20 left-0 right-0 bg-white"
            initial={false}
            // НАСТРОЙКА: Измените y: 100 на нужное значение для регулировки
            // насколько далеко футер уходит вниз при скрытии
            animate={collapsed ? { y: 100, opacity: 0 } : { y: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
        >
            <div className="p-4">
                {/* Сумма выделенных ячеек */}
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
        </motion.div>
    );
};