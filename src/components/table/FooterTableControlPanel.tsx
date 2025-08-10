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
    
    // Функция для определения, нужно ли показывать футер для коротких таблиц
    const shouldShowFooterForShortTable = (recordCount: number, screenHeight: number): boolean => {
        // Рассчитываем соотношение записей к высоте экрана
        const recordsPerScreen = recordCount / (screenHeight / 100); // записей на 100px экрана
        
        // console.log('Records per 100px screen:', recordsPerScreen);
        // console.log('Record count:', recordCount, 'Screen height:', screenHeight);

        // Если записей мало относительно экрана - показываем футер сразу
        // Адаптировано под популярные разрешения:
        // HD 1280×720, WXGA 1366×768, Full HD 1920×1080, WQHD 2560×1440, UWQHD 3100×1440, 4K 3840×2160, 8K 7680×4320
        
        if (recordsPerScreen <= 0.3) {
            // console.log('Very few records per screen - show footer immediately');
            return true;
        } else if (recordsPerScreen <= 1.4 && screenHeight <= 1080 && screenHeight > 800) {
            // console.log('Few records on HD/Full HD screen - show footer immediately');
            return true;
        } else if (recordsPerScreen <= 1.5 && screenHeight <= 1080 && screenHeight > 800) {
            // console.log('More records on HD/Full HD screen - show footer immediately');
            return true;
        } else if (recordsPerScreen <= 1.3 && screenHeight > 1080) {
            // console.log('Few records on large screen - show footer immediately');
            return true;
        } else if (recordsPerScreen <= 1.3 && screenHeight <= 768) {
            // console.log('Moderate records on WXGA screen - show footer immediately');
            return true;
        } else if (recordsPerScreen <= 1.2 && screenHeight <= 800) {
            // console.log('Moderate records on medium screen - show footer immediately');
            return true;
        } else if (recordsPerScreen <= 1.5 && screenHeight <= 720) {
            // console.log('More records on HD screen - show footer immediately');
            return true;
        } else if (recordsPerScreen <= 2.0 && screenHeight <= 600) {
            // console.log('Many records on small screen - show footer immediately');
            return true;
        }
        
        // console.log('Too many records per screen - hide footer');
        return false;
    };

        useEffect(() => {
        const handleScroll = () => {
            const scrollY = window.scrollY;
            const windowHeight = window.innerHeight;
            const documentHeight = document.documentElement.scrollHeight;
            
            // НАСТРОЙКА: Измените значение 50 на нужное количество пикселей
            // для регулировки насколько далеко от низа экрана показывать футер
            const distanceFromBottom = documentHeight - (scrollY + windowHeight);
            
            // console.log('distanceFromBottom:', distanceFromBottom);
            // console.log('documentHeight:', documentHeight);
            // console.log('windowHeight:', windowHeight);
            // console.log('scrollY:', scrollY);
            
            // Проверяем, нужно ли показывать футер для коротких таблиц
            // console.log('=== Footer Debug ===');
            // console.log('sortedDataLength:', sortedDataLength);
            // console.log('windowHeight:', windowHeight);
            // console.log('currentPage:', currentPage);
            // console.log('totalPages:', totalPages);
            // console.log('startIndex:', startIndex);
            // console.log('endIndex:', endIndex);
            
            // Не показываем футер если данных нет или они еще загружаются
            if (sortedDataLength === 0) {
                // console.log('No data loaded yet - hiding footer');
                setCollapsed(true);
                return;
            }
            
            const shouldShowForShort = shouldShowFooterForShortTable(sortedDataLength, windowHeight);
            // console.log('shouldShowForShort:', shouldShowForShort);
            // console.log('distanceFromBottom for long tables:', distanceFromBottom);
            // console.log('Final decision - shouldShowForShort:', shouldShowForShort, 'distanceFromBottom < 50:', distanceFromBottom < 50);

            // Проверяем, есть ли возможность скроллить (для отладки)
            const canScroll = documentHeight > windowHeight;
            // console.log('Can scroll:', canScroll, 'documentHeight:', documentHeight, 'windowHeight:', windowHeight);

            // Если таблица короткая и соответствует критериям - показываем футер сразу
            if (shouldShowForShort && !canScroll) {
                // console.log('Short table with no scroll - showing footer immediately');
                setCollapsed(false);
            } else if (shouldShowForShort && canScroll && distanceFromBottom < 50) {
                // console.log('Short table with scroll - showing footer at bottom');
                setCollapsed(false);
            } else if (distanceFromBottom < 50 && scrollY > 0) {
                // Для длинных таблиц показываем только в конце, но не в начале страницы
                // console.log('Long table - showing footer at bottom');
                setCollapsed(false);
            } else {
                // console.log('Hiding footer');
                setCollapsed(true);
            }
        };
        
        // Вызываем handleScroll сразу при монтировании
        handleScroll();
        
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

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