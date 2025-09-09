import Button from "@/shared/ui/button/Button";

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
}: FooterTableControlPanelProps) => {
    return (
        <div className="sticky bottom-0 z-20 bg-white border-t border-gray-200 shadow-lg">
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
                        Показано {startIndex} из {endIndex} товаров
                    </div>
                </div>
            </div>
        </div>
    );
};