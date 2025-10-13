import React from 'react';
import {Select} from "@/shared/ui/select/Select";
import Checkbox from "@/shared/ui/checkbox/Checkbox";
import InfoTooltip from "@/shared/ui/tooltip/InfoTooltip";

interface CheckboxStates {
    considerBuyoutPercent: boolean;
    showByDays: boolean;
    showActualDataCharts: boolean;
}

interface FilterPanelProps {
    checkboxStates: CheckboxStates;
    onCheckboxChange: (key: keyof CheckboxStates) => (checked: boolean) => void;
}

const checkboxOptions = [
    {
        key: 'considerBuyoutPercent' as keyof CheckboxStates,
        label: 'Учесть % выкупа',
        tooltip: 'Доп. информация'
    },
    {
        key: 'showByDays' as keyof CheckboxStates,
        label: 'Показывать по дням',
        tooltip: 'Доп. информация'
    },
    {
        key: 'showActualDataCharts' as keyof CheckboxStates,
        label: 'Показать графики актуальных данных',
        tooltip: 'Доп. информация'
    },
];

export const FilterPanel: React.FC<FilterPanelProps> = ({ 
    checkboxStates, 
    onCheckboxChange 
}) => {
    return (
        <div className="mr-3 w-[310px] h-[300px] px-4 pt-3 pb-3.5 bg-[#F9F9F9] border-r border-[#78829D]">
            <div className="flex items-center gap-2">
                <Select
                    size="sm"
                    value="ООО СМАРТ ХАУС"
                    onChange={() => {}}
                    options={["ООО СМАРТ ХАУС", "ООО РОМАШКА", "ООО КВАРТИРА"]}
                    width={190}
                />
                <Select
                    size="sm"
                    value="Июнь"
                    onChange={() => {}}
                    options={["Июнь", "Май", "Апрель"]}
                    width={80}
                />
            </div>
            <div className="mt-3 flex flex-col gap-1.5">
                <div className="text-xs text-[#252F4A]">Сортировать по</div>
                <Select
                    size="sm"
                    value="Заказы, ₽"
                    onChange={() => {}}
                    options={["ООО СМАРТ ХАУС", "ООО РОМАШКА", "ООО КВАРТИРА"]}
                />
            </div>
            <div className="mt-3 flex flex-col gap-1.5">
                <div className="text-xs text-[#252F4A]">Фильтровать по</div>
                <div className="flex items-center gap-1.5">
                    <Select
                        size="sm"
                        value="Тег"
                        onChange={() => {}}
                        options={["Тег"]}
                        width={136}
                    />
                    <Select
                        size="sm"
                        value="Выберите"
                        onChange={() => {}}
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
                        onChange={onCheckboxChange(option.key)}
                    />
                    <div className="text-xs text-[#78829D]">
                        {option.label}
                    </div>
                    <InfoTooltip text={option.tooltip} position="right"/>
                </div>
            ))}
        </div>
    );
};

