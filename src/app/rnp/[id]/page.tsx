'use client';

import React, {UIEvent, useRef, useState, useEffect} from 'react';
import LayoutTablePage from "@/shared/ui/layouts/LayoutTablePage";
import CustomScrollbar, {CustomScrollbarHandle} from "@/shared/ui/scrollbar/CustomScrollbar";
import {PeriodMetricsTable} from "@/app/rnp/components";
import {ProductMetricsTable} from "@/app/rnp/components";
import {PeriodTableHeader} from "@/app/rnp/components";
import { CheckboxStates, ChartType } from "@/app/rnp/types";

const mockClicksData = [
    {
        title: "Кликов всего",
        metricName: "Кликов",
        chartData: [120, 150, 180, 160, 200, 190, 220, 120, 150, 180, 160, 200, 190, 220, 120, 150, 180, 160, 200, 190, 220, 180, 160, 200, 190, 222, 234, 123, 123, 234, 314],
        labels: ["ABC Топ", "ABC Слив"],
        values: ["22", "4 шт"],
        valueColors: ["", ""],
        color: "#0000FF",
        chartType: ChartType.BAR
    },
    {
        title: "Остатки",
        metricName: "Остатков",
        chartData: [123, 234, 123, 342, 345, 190, 456, 120, 567, 180, 678, 234, 345, 234, 534, 234, 345, 345, 342, 534, 220, 180, 160, 200, 190, 220, 234, 123, 123, 234, 314],
        labels: ["Общий % локальных заказов"],
        values: ["42,62%"],
        valueColors: ["#F8285A1A"],
        color: "#FF9900",
        chartType: ChartType.BAR
    },
    {
        title: "% Выкупа",
        metricName: "Выкупа",
        chartData: [30, 120, 45, 150, 60, 180, 50, 170, 40, 190, 70, 160, 55, 200, 65, 175, 50, 195, 75, 165, 85, 180, 160, 200, 190, 220, 234, 123, 123, 234, 314],
        labels: ["Остатки", "Хватит на"],
        values: ["31 650", "69,13"],
        valueColors: ["", "#F6B1001A"],
        color: "#FF9900",
        chartType: ChartType.LINE
    },
    {
        title: "КРРР",
        metricName: "КРРР",
        chartData: [12, 32, 2, 34, 32, 3, 4, 10, 16, 20, 19, 20, 18, 10, 20, 19, 20, 10, 16, 20, 10, 16, 20, 19, 10, 16, 12, 32, 2, 34, 23],
        labels: ["КРРР"],
        values: ["74,56%"],
        valueColors: ["#17C6531A"],
        color: "#762ADA",
        chartType: ChartType.LINE
    },
    {
        title: "Маржа до ДРРР",
        metricName: "Маржа",
        chartData: [ 10, 20, 19, 20, 10, 16, 20, 10, 16, 20, 19, 10, 16, 12, 32, 2, 34, 12, 32, 2, 34, 32, 3, 4, 10, 16, 20, 19, 20, 18, 10],
        labels: ["Маржа до ДРР", "Маржа с ДРР"],
        values: ["23,63%", "17,62%"],
        valueColors: ["", ""],
        color: "#17C653",
        chartType: ChartType.BAR
    }
];

const mockClicksDataProduct = [
    {
        title: "Кликов всего",
        metricName: "Кликов",
        chartData: [120, 150, 180, 160, 200, 190, 220, 120, 150, 180, 160, 200, 190, 220, 120, 150, 180, 160, 200, 190, 220, 180, 160, 200, 190, 222, 234, 123, 123, 234, 314],
        labels: ["Опасности", "ABC анализ"],
        values: ["6", "TOP"],
        valueColors: ["#F6B1001A", ""],
        color: "#0000FF",
        chartType: ChartType.BAR
    },
    {
        title: "Остатки",
        metricName: "Остатков",
        chartData: [123, 234, 123, 342, 345, 190, 456, 120, 567, 180, 678, 234, 345, 234, 534, 234, 345, 345, 342, 534, 220, 180, 160, 200, 190, 220, 234, 123, 123, 234, 314],
        labels: ["Общий % локальных заказов"],
        values: ["42,62%"],
        valueColors: ["#F8285A1A"],
        color: "#FF9900",
        chartType: ChartType.BAR
    },
    {
        title: "% Выкупа",
        metricName: "Выкупа",
        chartData: [30, 120, 45, 150, 60, 180, 50, 170, 40, 190, 70, 160, 55, 200, 65, 175, 50, 195, 75, 165, 85, 180, 160, 200, 190, 220, 234, 123, 123, 234, 314],
        labels: ["Остатки", "Хватит на"],
        values: ["31 650", "69,13"],
        valueColors: ["", "#F6B1001A"],
        color: "#FF9900",
        chartType: ChartType.BAR
    },
    {
        title: "КРРР",
        metricName: "КРРР",
        chartData: [12, 32, 2, 34, 32, 3, 4, 10, 16, 20, 19, 20, 18, 10, 20, 19, 20, 10, 16, 20, 10, 16, 20, 19, 10, 16, 12, 32, 2, 34, 23],
        labels: ["КРРР"],
        values: ["74,56%"],
        valueColors: ["#17C6531A"],
        color: "#762ADA",
        chartType: ChartType.LINE
    },
    {
        title: "Маржа до ДРРР",
        metricName: "Маржа",
        chartData: [ 10, 20, 19, 20, 10, 16, 20, 10, 16, 20, 19, 10, 16, 12, 32, 2, 34, 12, 32, 2, 34, 32, 3, 4, 10, 16, 20, 19, 20, 18, 10],
        labels: ["Маржа до ДРР", "Маржа с ДРР"],
        values: ["23,63%", "17,62%"],
        valueColors: ["", ""],
        color: "#17C653",
        chartType: ChartType.BAR
    }
];

const mockMetricsData: Array<{
    title: string;
    labels: [string, string];
    values: [string, string];
}> = [
    {
        title: "Средний чек",
        labels: ["Цена с СПП", "СПП"],
        values: ["200 ₽", "30%"]
    },
    {
        title: "Заказы",
        labels: ["Сумма, ₽", "Кол-во"],
        values: ["986 667 ₽", "706"]
    },
    {
        title: "Выкупы",
        labels: ["Сумма, ₽", "Кол-во"],
        values: ["986 667 ₽", "706"]
    },
    {
        title: "Рекламный бюджет",
        labels: ["Сумма, ₽", "ДРР"],
        values: ["986 667 ₽", "12,99%"]
    },
    {
        title: "Прибыль расчет",
        labels: ["Сумма, ₽", "Маржа с ДРР"],
        values: ["986 667 ₽", "12,99%"]
    }
];

const mockMonthlyForecastData: Array<{
    values: [string, string];
    percent: [string, string];
    colors: [string, string];
}> = [
    {
        values: ["200 ₽", "30%"],
        percent: ["100%", "120%"],
        colors: ["#17C653", "#F8285A"]
    },
    {
        values: ["986 667 ₽", "706"],
        percent: ["87%", "100%"],
        colors: ["#F6B100", "#17C653"]
    },
    {
        values: ["986 667 ₽", "706"],
        percent: ["100%", "100%"],
        colors: ["#17C653", "#17C653"]
    },
    {
        values: ["986 667 ₽", "12,99%"],
        percent: ["100%", "100%"],
        colors: ["#17C653", "#17C653"]
    },
    {
        values: ["986 667 ₽", "12,99%"],
        percent: ["100%", "9,12%"],
        colors: ["#17C653", "#F6B100"]
    }
];

const mockDatesData: Array<{
    date: string;
    headerBg: string;
    values: [string, string][];
}> = [
    {
        date: "01.06.2025",
        headerBg: "#DBDFE9",
        values: [
            ["200 ₽", "30%"],
            ["986 667 ₽", "706"],
            ["986 667 ₽", "706"],
            ["986 667 ₽", "12,99%"],
            ["986 667 ₽", "12,99%"]
        ]
    },
    {
        date: "02.06.2025",
        headerBg: "#F1F1F4",
        values: [
            ["210 ₽", "32%"],
            ["1 000 000 ₽", "800"],
            ["950 000 ₽", "750"],
            ["120 000 ₽", "11,50%"],
            ["150 000 ₽", "15,00%"]
        ]
    },
    {
        date: "03.06.2025",
        headerBg: "#DBDFE9",
        values: [
            ["195 ₽", "28%"],
            ["890 000 ₽", "650"],
            ["880 000 ₽", "640"],
            ["95 000 ₽", "10,70%"],
            ["125 000 ₽", "14,20%"]
        ]
    },
    {
        date: "04.06.2025",
        headerBg: "#F1F1F4",
        values: [
            ["220 ₽", "35%"],
            ["1 100 000 ₽", "900"],
            ["1 050 000 ₽", "850"],
            ["140 000 ₽", "12,70%"],
            ["180 000 ₽", "16,40%"]
        ]
    }
];

const mockProducts = [
    {
        id: "product-1",
        productId: "197899146",
        imageSrc: "/images/mock-images/mock-product-photo.png",
        warningsCount: 46,
        organicPercent: "67%",
        searchAdsPercent: "15%",
        categoryAdsPercent: "13%",
        externalPercent: "0%",
        title: "Трусы кружевные набор высокая посадка 5 штук",
        article: "C_lace_n3",
        tags: ['Тег 1', 'Тег 2']
    },
    {
        id: "product-2",
        productId: "198765432",
        imageSrc: "/images/mock-images/mock-product-photo.png",
        warningsCount: 23,
        organicPercent: "72%",
        searchAdsPercent: "18%",
        categoryAdsPercent: "8%",
        externalPercent: "2%",
        title: "Платье летнее хлопковое с принтом цветы",
        article: "D_summer_n1",
        tags: ['Летнее', 'Хит']
    },
    {
        id: "product-3",
        productId: "199123456",
        imageSrc: "/images/mock-images/mock-product-photo.png",
        warningsCount: 12,
        organicPercent: "55%",
        searchAdsPercent: "25%",
        categoryAdsPercent: "18%",
        externalPercent: "2%",
        title: "Футболка базовая хлопок 100% комплект 3 шт",
        article: "T_basic_n5",
        tags: ['Базовый', 'Комплект']
    }
];

export default function RnpPage() {
    const [warningsOpenState, setWarningsOpenState] = useState<Record<string, boolean>>({
        'product-1': false,
        'product-2': false,
        'product-3': false,
    });
    const [checkboxStates, setCheckboxStates] = useState<CheckboxStates>({
        considerBuyoutPercent: false,
        showByDays: false,
        showActualDataCharts: false,
    });

    const scrollRefs = useRef<(HTMLDivElement | null)[]>([]);
    const scrollbarRef = useRef<CustomScrollbarHandle>(null);
    const isSyncing = useRef(false);

    const handleCheckboxChange = (key: keyof typeof checkboxStates) => (checked: boolean) => {
        setCheckboxStates(prev => ({
            ...prev,
            [key]: checked
        }));
    };

    const syncScroll = (sourceIndex: number) => (e: UIEvent<HTMLDivElement>) => {
        if (isSyncing.current) return;
        isSyncing.current = true;

        const element = e.currentTarget as HTMLDivElement;
        const left = element.scrollLeft;
        const max = element.scrollWidth - element.clientWidth;

        scrollRefs.current.forEach((ref, index) => {
            if (ref && index !== sourceIndex) {
                ref.scrollLeft = left;
            }
        });

        scrollbarRef.current?.updatePosition(left, max);

        isSyncing.current = false;
    };

    const handleCustomScrollbarChange = (position: number) => {
        if (isSyncing.current) return;
        isSyncing.current = true;

        scrollRefs.current.forEach((ref) => {
            if (ref) {
                ref.scrollLeft = position;
            }
        });

        isSyncing.current = false;
    };

    useEffect(() => {
        const initializeScrollbar = () => {
            const firstScrollableElement = scrollRefs.current[0];
            if (firstScrollableElement && scrollbarRef.current) {
                const max = firstScrollableElement.scrollWidth - firstScrollableElement.clientWidth;
                if (max > 0) {
                    scrollbarRef.current.updatePosition(0, max);
                }
            }
        };

        initializeScrollbar();

        const timeoutId = setTimeout(initializeScrollbar, 100);

        const handleResize = () => {
            setTimeout(initializeScrollbar, 50);
        };
        
        window.addEventListener('resize', handleResize);
        
        return () => {
            clearTimeout(timeoutId);
            window.removeEventListener('resize', handleResize);
        };
    }, []);

    return (
        <LayoutTablePage>
            <h1 className="mx-[30px] my-[23px] text-xl font-semibold">
                РНП
            </h1>
                <PeriodTableHeader
                    checkboxStates={checkboxStates}
                    mockDatesData={mockDatesData}
                    scrollRef={(el) => {
                        scrollRefs.current[0] = el;
                    }}
                    onScroll={syncScroll(0)}
                />
            <div className="flex flex-col gap-6 w-full px-4">
                <PeriodMetricsTable
                    checkboxStates={checkboxStates}
                    onCheckboxChange={handleCheckboxChange}
                    scrollRef={(el) => {
                        scrollRefs.current[1] = el;
                    }}
                    onScroll={syncScroll(1)}
                    mockMetricsData={mockMetricsData}
                    mockClicksData={mockClicksData}
                    mockMonthlyForecastData={mockMonthlyForecastData}
                    mockDatesData={mockDatesData}
                />
                {mockProducts.map((product, index) => (
                    <ProductMetricsTable
                        key={product.id}
                        checkboxStates={checkboxStates}
                        warningsOpen={warningsOpenState[product.id] || false}
                        onWarningsToggle={() => setWarningsOpenState(prev => ({
                            ...prev,
                            [product.id]: !prev[product.id]
                        }))}
                        scrollRef={(el) => {
                            scrollRefs.current[index + 2] = el;
                        }}
                        onScroll={syncScroll(index + 2)}
                        mockMetricsData={mockMetricsData}
                        mockClicksData={mockClicksDataProduct}
                        mockMonthlyForecastData={mockMonthlyForecastData}
                        mockDatesData={mockDatesData}
                        productData={{
                            productId: product.productId,
                            imageSrc: product.imageSrc,
                            warningsCount: product.warningsCount,
                            organicPercent: product.organicPercent,
                            searchAdsPercent: product.searchAdsPercent,
                            categoryAdsPercent: product.categoryAdsPercent,
                            externalPercent: product.externalPercent,
                            title: product.title,
                            article: product.article,
                            tags: product.tags
                        }}
                    />
                    ))}
                </div>
            <CustomScrollbar
                ref={scrollbarRef}
                onScroll={handleCustomScrollbarChange}
            />
        </LayoutTablePage>
    );
}
