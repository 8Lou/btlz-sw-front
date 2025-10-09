'use client';

import React, {UIEvent, useRef, useState} from 'react';
import LayoutTablePage from "@/shared/ui/layouts/LayoutTablePage";
import {Select} from "@/shared/ui/select/Select";
import Checkbox from "@/shared/ui/checkbox/Checkbox";
import InfoTooltip from "@/shared/ui/tooltip/InfoTooltip";

const clicksData = [
    {
        title: "Кликов Всего",
        chartText: "тут будет график кликов",
        labels: ["Топ", "Слив"],
        values: ["22", "4 шт"]
    },
    {
        title: "Остатка",
        chartText: "тут будет график кликов",
        labels: ["Общий % локальных заказов"],
        values: ["42,62%"]
    },
    {
        title: "% Выкупа",
        chartText: "тут будет график кликов",
        labels: ["Остатки", "Хватит на"],
        values: ["31 650", "69,13"]
    },
    {
        title: "КРРР",
        chartText: "тут будет график кликов",
        labels: ["КРРР"],
        values: ["74,56%"]
    },
    {
        title: "Маржа до ДРРР",
        chartText: "тут будет график кликов",
        labels: ["Маржа до ДРР", "Маржа с ДРР"],
        values: ["23,63%", "17,62%"]
    }
];

const metricsData = [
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
        values: ["986 667 ₽", "706"]
    },
    {
        title: "Прибыль расчет",
        labels: ["Сумма, ₽", "Маржа с ДРР"],
        values: ["986 667 ₽", "706"]
    }
];

export default function RnpPage() {
    const [checkboxStates, setCheckboxStates] = useState({
        considerBuyoutPercent: false,
        showByDays: false,
        showActualDataCharts: false,
    });

    const checkboxOptions = [
        {
            key: 'considerBuyoutPercent' as keyof typeof checkboxStates,
            label: 'Учесть % выкупа',
            tooltip: 'Доп. информация'
        },
        {
            key: 'showByDays' as keyof typeof checkboxStates,
            label: 'Показывать по дням',
            tooltip: 'Доп. информация'
        },
        {
            key: 'showActualDataCharts' as keyof typeof checkboxStates,
            label: 'Показать графики актуальных данных',
            tooltip: 'Доп. информация'
        },
    ];

    const scrollRef1 = useRef<HTMLDivElement | null>(null);
    const scrollRef2 = useRef<HTMLDivElement | null>(null);
    const isSyncing = useRef(false);

    const handleCheckboxChange = (key: keyof typeof checkboxStates) => (checked: boolean) => {
        setCheckboxStates(prev => ({
            ...prev,
            [key]: checked
        }));
    };

    const syncScroll = (source: 'one' | 'two') => (e: UIEvent<HTMLDivElement>) => {
        if (isSyncing.current) return;
        isSyncing.current = true;
        const left = (e.currentTarget as HTMLDivElement).scrollLeft;
        if (source === 'one' && scrollRef2.current) scrollRef2.current.scrollLeft = left;
        if (source === 'two' && scrollRef1.current) scrollRef1.current.scrollLeft = left;
        requestAnimationFrame(() => {
            isSyncing.current = false;
        });
    };

    return (
        <LayoutTablePage>
            <h1 className="mx-[30px] my-[23px] text-xl font-semibold">
                РНП
            </h1>
            <div className="px-4 h-[1000px] flex flex-col gap-6 w-full max-w-full overflow-hidden">
                <div ref={scrollRef1} onScroll={syncScroll('one')}
                     className="border-2 border-[#78829D] rounded-lg overflow-x-auto overflow-y-hidden relative w-full">
                    <div className="flex">
                        <div className="flex bg-white border-r border-[#78829D]">
                            <div className="bg-white">
                                <div
                                    className="w-[323px] px-4 py-[13px] font-medium text-xs text-[#090E1C] bg-[#F1F1F4] border-b border-[#78829D]">
                                    Итог
                                </div>
                                <div
                                    className="mr-3 w-[310px] h-[300px] px-4 pt-3 pb-3.5 bg-[#F9F9F9] border-r border-[#78829D]">
                                    <div className="flex items-center gap-2">
                                        <Select
                                            size="sm"
                                            value="ООО СМАРТ ХАУС"
                                            onChange={() => {
                                            }}
                                            options={["ООО СМАРТ ХАУС", "ООО РОМАШКА", "ООО КВАРТИРА"]}
                                            width={190}
                                        />
                                        <Select
                                            size="sm"
                                            value="Июнь"
                                            onChange={() => {
                                            }}
                                            options={["Июнь", "Май", "Апрель"]}
                                            width={80}
                                        />
                                    </div>
                                    <div className="mt-3 flex flex-col gap-1.5">
                                        <div className="text-xs text-[#252F4A]">Сортировать по</div>
                                        <Select
                                            size="sm"
                                            value="Заказы, ₽"
                                            onChange={() => {
                                            }}
                                            options={["ООО СМАРТ ХАУС", "ООО РОМАШКА", "ООО КВАРТИРА"]}
                                        />
                                    </div>
                                    <div className="mt-3 flex flex-col gap-1.5">
                                        <div className="text-xs text-[#252F4A]">Фильтровать по</div>
                                        <div className="flex items-center gap-1.5">
                                            <Select
                                                size="sm"
                                                value="Тег"
                                                onChange={() => {
                                                }}
                                                options={["Тег"]}
                                                width={136}
                                            />
                                            <Select
                                                size="sm"
                                                value="Выберите"
                                                onChange={() => {
                                                }}
                                                options={["Выберите"]}
                                                width={136}
                                            />
                                        </div>
                                    </div>
                                    {checkboxOptions.map((option) => (
                                        <div key={option.key} className="mt-5 flex items-center gap-1.5">
                                            <Checkbox
                                                size="sm"
                                                checked={checkboxStates[option.key]}
                                                onChange={handleCheckboxChange(option.key)}
                                            />
                                            <div className="text-xs text-[#78829D]">
                                                {option.label}
                                            </div>
                                            <InfoTooltip text={option.tooltip} position="right" />
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="bg-white">
                                 <div className="w-[832px] flex justify-between font-medium text-xs text-[#090E1C] bg-[#F1F1F4] border-b border-l border-[#78829D]">
                                     <div className="px-4 py-[13px]">
                                         Показатели актуальные
                                     </div>
                                     <div className="flex gap-1 items-center w-[120px] px-4 py-[12.5px] border-l border-[#DBDFE9]">
                                         План день
                                         <InfoTooltip text="Доп. информация" position="bottom" />
                                     </div>
                                 </div>
                                <div className="flex">
                                    <div className="mr-3 w-[460px] h-[300px] bg-[#F9F9F9] border-x border-[#78829D]">
                                        {clicksData.map((click, index) => (
                                            <div key={index}
                                                 className="flex text-sm text-[#252F4A] border-b border-[#78829D]">
                                                <div
                                                    className="w-[100px] h-[59px] pl-4 py-2 border-r border-[#DBDFE9] flex items-center">
                                                    <div className="text-sm font-medium text-[#252F4A]">
                                                        {click.title}
                                                    </div>
                                                </div>
                                                <div
                                                    className="w-[150px] h-[59px] p-2 border-r border-[#DBDFE9] flex items-center">
                                                    <div className="text-sm text-[#78829D]">
                                                        {click.chartText}
                                                    </div>
                                                </div>
                                                <div>
                                                    <div
                                                        className={`w-[120px] h-[${click.labels[1] ? 29.5 : 59}px] pl-4 py-1 border-r border-b border-[#DBDFE9] flex items-center`}>
                                                        <div className="text-sm/4 text-[#252F4A]">
                                                            {click.labels[0]}
                                                        </div>
                                                    </div>
                                                    {click.labels[1] && <div
                                                        className="w-[120px] h-[29.5px] pl-4 py-1 border-r border-[#DBDFE9] flex items-center">
                                                        <div className="text-sm text-[#252F4A]">
                                                            {click.labels[1]}
                                                        </div>
                                                    </div>}
                                                </div>
                                                <div className="text-center">
                                                    <div
                                                        className={`w-[90px] h-[${click.values[1] ? 29.5 : 59}px] p-1 ${index === clicksData.length - 1 ? 'border-[#DBDFE9]' : 'border-b border-[#DBDFE9]'} flex items-center justify-center`}>
                                                        <div className="text-sm text-[#252F4A]">
                                                            {click.values[0]}
                                                        </div>
                                                    </div>
                                                    {click.values[1] && <div
                                                        className="w-[90px] h-[29.5px] p-1 border-[#DBDFE9] flex items-center justify-center">
                                                        <div className="text-sm text-[#252F4A]">
                                                            {click.values[1]}
                                                        </div>
                                                    </div>}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="text-sm text-[#252F4A] border-x border-[#78829D]">
                                        {metricsData.map((metric, index) => (
                                            <div key={index} className="flex border-b border-[#78829D]">
                                                <div
                                                    className="w-[120px] h-[59px] px-4 py-2 border-r border-[#DBDFE9] flex items-center">
                                                    <div className="font-semibold text-sm text-[#252F4A]">
                                                        {metric.title}
                                                    </div>
                                                </div>
                                                <div>
                                                    <div
                                                        className="w-[119px] h-[29px] pl-4 py-1 border-r border-b border-[#DBDFE9] flex items-center">
                                                        <div className="text-sm text-[#252F4A]">
                                                            {metric.labels[0]}
                                                        </div>
                                                    </div>
                                                    <div
                                                        className="bg-[#F1F1F4] w-[119px] h-[29px] pl-4 py-1 border-r border-[#DBDFE9] flex items-center">
                                                        <div className="text-sm text-[#252F4A]">
                                                            {metric.labels[1]}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="text-center">
                                                    <div
                                                        className={`w-[119px] h-[29px] p-1 border-b border-[#DBDFE9] flex items-center justify-center`}>
                                                        <div className="text-sm text-[#252F4A]">
                                                            {metric.values[0]}
                                                        </div>
                                                    </div>
                                                    <div
                                                        className="bg-[#F1F1F4] w-[119px] h-[29px] p-1 border-[#DBDFE9] flex items-center justify-center">
                                                        <div className="text-sm text-[#252F4A]">
                                                            {metric.values[1]}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="ml-10 flex min-w-[1000px]">
                            123
                            123
                            123
                            123
                            123
                            123
                            123
                            123
                            123
                            123
                            123
                            123
                            123
                            123
                            123
                            123
                            123
                            123
                            123
                            123
                            123
                            123
                            123
                            123
                            123
                            123
                        </div>
                    </div>
                </div>
            </div>
        </LayoutTablePage>
    );
}
