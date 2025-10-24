'use client';

import React, {UIEvent, useRef, useState, useEffect} from 'react';
import LayoutTablePage from "@/shared/ui/layouts/LayoutTablePage";
import CustomScrollbar, {CustomScrollbarHandle} from "@/shared/ui/scrollbar/CustomScrollbar";
import {PeriodMetricsTable} from "@/app/rnp/components";
import {ProductMetricsTable} from "@/app/rnp/components";
import {PeriodTableHeader} from "@/app/rnp/components";
import { CheckboxStates, ChartType } from "@/app/rnp/types";
import styles from './styles.module.scss'

const juneDates = Array.from({ length: 30 }, (_, i) => `${i + 1}.06`);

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
        valueColors: ["#F8285A80"],
        color: "#FF9900",
        chartType: ChartType.BAR
    },
    {
        title: "% Выкупа",
        metricName: "Выкупа",
        chartData: [30, 120, 45, 150, 60, 180, 50, 170, 40, 190, 70, 160, 55, 200, 65, 175, 50, 195, 75, 165, 85, 180, 160, 200, 190, 220, 234, 123, 123, 234, 314],
        labels: ["Остатки", "Хватит на"],
        values: ["31 650", "69,13"],
        valueColors: ["", "#F6B1004D"],
        color: "#FF9900",
        chartType: ChartType.LINE
    },
    {
        title: "КРРР",
        metricName: "КРРР",
        chartData: [12, 32, 2, 34, 32, 3, 4, 10, 16, 20, 19, 20, 18, 10, 20, 19, 20, 10, 16, 20, 10, 16, 20, 19, 10, 16, 12, 32, 2, 34, 23],
        labels: ["КРРР"],
        values: ["74,56%"],
        valueColors: ["#17C6534D"],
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
        chartType: ChartType.LINE
    }
];

const mockClicksDataProduct = [
    {
        title: "Кликов всего",
        metricName: "Кликов",
        chartData: [120, 150, 180, 160, 200, 190, 220, 120, 150, 180, 160, 200, 190, 220, 120, 150, 180, 160, 200, 190, 220, 180, 160, 200, 190, 222, 234, 123, 123, 234, 314],
        labels: ["Опасностей", "ABC анализ"],
        values: ["6", "TOP"],
        valueColors: ["#F6B1004D", ""],
        color: "#0000FF",
        chartType: ChartType.BAR
    },
    {
        title: "Остатки",
        metricName: "Остатков",
        chartData: [123, 234, 123, 342, 345, 190, 456, 120, 567, 180, 678, 234, 345, 234, 534, 234, 345, 345, 342, 534, 220, 180, 160, 200, 190, 220, 234, 123, 123, 234, 314],
        labels: ["Общий % локальных заказов"],
        values: ["42,62%"],
        valueColors: ["#F8285A80"],
        color: "#FF9900",
        chartType: ChartType.BAR
    },
    {
        title: "% Выкупа",
        metricName: "Выкупа",
        chartData: [30, 120, 45, 150, 60, 180, 50, 170, 40, 190, 70, 160, 55, 200, 65, 175, 50, 195, 75, 165, 85, 180, 160, 200, 190, 220, 234, 123, 123, 234, 314],
        labels: ["Остатки", "Хватит на"],
        values: ["31 650", "69,13"],
        valueColors: ["", "#F6B1004D"],
        color: "#FF9900",
        chartType: ChartType.BAR
    },
    {
        title: "КРРР",
        metricName: "КРРР",
        chartData: [12, 32, 2, 34, 32, 3, 4, 10, 16, 20, 19, 20, 18, 10, 20, 19, 20, 10, 16, 20, 10, 16, 20, 19, 10, 16, 12, 32, 2, 34, 23],
        labels: ["КРРР"],
        values: ["74,56%"],
        valueColors: ["#17C6534D"],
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
        chartType: ChartType.LINE
    }
];

const mockChartFor30days = [
    {
        metricName: "Кликов",
        chartData: [120, 150, 180, 160, 200, 190, 220, 120, 150, 180, 160, 200, 190, 220, 120, 150, 180, 160, 200, 190, 220, 180, 160, 200, 190, 222, 234, 123, 123, 234, 314],
        color: "#0000FF",
        chartType: ChartType.LINE
    },
    {
        metricName: "Остатков",
        chartData: [123, 234, 123, 342, 345, 190, 456, 120, 567, 180, 678, 234, 345, 234, 534, 234, 345, 345, 342, 534, 220, 180, 160, 200, 190, 220, 234, 123, 123, 234, 314],
        color: "#78829D",
        chartType: ChartType.BAR,
        secondaryData: [80, 150, 90, 200, 250, 130, 300, 85, 400, 120, 450, 160, 240, 180, 380, 160, 240, 240, 230, 380, 150, 120, 110, 140, 130, 150, 160, 80, 80, 160, 210],
        secondaryMetricName: "Продаж",
        secondaryColor: "#0000FF"
    },
    {
        metricName: "Выкупа",
        chartData: [30, 120, 45, 150, 60, 180, 50, 170, 40, 190, 70, 160, 55, 200, 65, 175, 50, 195, 75, 165, 85, 180, 160, 200, 190, 220, 234, 123, 123, 234, 314],
        color: "#78829D",
        chartType: ChartType.BAR,
        secondaryData: [20, 80, 30, 100, 40, 120, 35, 110, 25, 125, 45, 105, 35, 130, 40, 115, 30, 125, 50, 110, 55, 120, 105, 130, 125, 145, 155, 80, 80, 155, 205],
        secondaryMetricName: "Возвратов",
        secondaryColor: "#FF956E"
    },
    {
        metricName: "КРРР",
        chartData: [12, 32, 2, 34, 32, 3, 4, 10, 16, 20, 19, 20, 18, 10, 20, 19, 20, 10, 16, 20, 10, 16, 20, 19, 10, 16, 12, 32, 2, 34, 23],
        color: "#E60E11",
        chartType: ChartType.LINE
    },
    {
        metricName: "Маржа",
        chartData: [10, 20, 19, 20, 10, 16, 20, 10, 16, 20, 19, 10, 16, 12, 32, 2, 34, 12, 32, 2, 34, 32, 3, 4, 10, 16, 20, 19, 20, 18, 10],
        color: "#78829D",
        chartType: ChartType.BAR,
        secondaryData: [5, 15, 12, 15, 5, 10, 15, 5, 10, 15, 12, 5, 10, 8, 25, 1, 28, 8, 25, 1, 28, 25, 2, 3, 5, 10, 15, 12, 15, 12, 5],
        secondaryMetricName: "Прибыль",
        secondaryColor: "#44CD72"
    }
];

const mockMetricsData: Array<{
    title: string;
    labels: [string, string];
    values: [string, string];
    linkButtonTitle?: [string, string];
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
        values: ["986 667 ₽", "706"],
        linkButtonTitle: ["Факт", "Прогноз"]
    },
    {
        title: "Рекламный бюджет",
        labels: ["Сумма, ₽", "ДРР"],
        values: ["986 667 ₽", "12,99%"],
        linkButtonTitle: ["от Выкупов", "от Заказов"]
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
    const datesDataRef = useRef<HTMLDivElement>(null);
    const isSyncing = useRef(false);

    const handleCheckboxChange = (key: keyof typeof checkboxStates) => (checked: boolean) => {
        const currentScrollPosition = scrollRefs.current[0]?.scrollLeft || 0;
        
        setCheckboxStates(prev => ({
            ...prev,
            [key]: checked
        }));

        if (key === 'showByDays' && checked && datesDataRef.current) {
            setTimeout(() => {
                datesDataRef.current?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start',
                    inline: 'nearest'
                });
                
                setTimeout(() => {
                    const firstScrollableElement = scrollRefs.current[0];
                    if (firstScrollableElement && scrollbarRef.current) {
                        const max = firstScrollableElement.scrollWidth - firstScrollableElement.clientWidth;
                        if (max > 0) {
                            const columnWidth = 150;
                            const newScrollPosition = Math.min(currentScrollPosition + columnWidth, max);
                            
                            firstScrollableElement.scrollTo({
                                left: newScrollPosition,
                                behavior: 'smooth'
                            });

                            scrollbarRef.current.updatePosition(newScrollPosition, max);
                        }
                    }
                }, 400);
            }, 100);
        }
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
                    const currentPosition = firstScrollableElement.scrollLeft || 0;
                    scrollbarRef.current.updatePosition(currentPosition, max);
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

    useEffect(() => {
        const updateScrollbarForDaysToggle = () => {
            const firstScrollableElement = scrollRefs.current[0];
            if (firstScrollableElement && scrollbarRef.current) {
                const max = firstScrollableElement.scrollWidth - firstScrollableElement.clientWidth;
                if (max > 0) {
                    const currentPosition = firstScrollableElement.scrollLeft || 0;
                    scrollbarRef.current.updatePosition(currentPosition, max);
                }
            }
        };

        const timeoutId = setTimeout(updateScrollbarForDaysToggle, 50);
        
        return () => clearTimeout(timeoutId);
    }, [checkboxStates.showByDays]);

    return (
        <LayoutTablePage>
            <h1 className={styles.title}>
                РНП
            </h1>
                <PeriodTableHeader
                    ref={datesDataRef}
                    checkboxStates={checkboxStates}
                    mockDatesData={mockDatesData}
                    scrollRef={(el) => {
                        scrollRefs.current[0] = el;
                    }}
                    onScroll={syncScroll(0)}
                    onCheckboxChange={handleCheckboxChange}
                />
            <div className={styles.content}>
                <PeriodMetricsTable
                    checkboxStates={checkboxStates}
                    onCheckboxChange={handleCheckboxChange}
                    scrollRef={(el) => {
                        scrollRefs.current[1] = el;
                    }}
                    onScroll={syncScroll(1)}
                    mockMetricsData={mockMetricsData}
                    mockClicksData={mockClicksData}
                    mockChartFor30days={mockChartFor30days}
                    mockMonthlyForecastData={mockMonthlyForecastData}
                    mockDatesData={mockDatesData}
                    chartDates={juneDates}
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
                        mockChartFor30days={mockChartFor30days}
                        mockMonthlyForecastData={mockMonthlyForecastData}
                        mockDatesData={mockDatesData}
                        chartDates={juneDates}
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
