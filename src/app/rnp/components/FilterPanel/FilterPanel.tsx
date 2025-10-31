import React, {useEffect, useState} from 'react';
import {Select} from "@/shared/ui/select/Select";
import Checkbox from "@/shared/ui/checkbox/Checkbox";
import InfoTooltip from "@/shared/ui/tooltip/InfoTooltip";
import { CheckboxStates, Filter, Ordering } from '../../types';
import styles from './FilterPanel.module.scss';

export interface RnpFiltersData {
    filters: Array<{
        type: 'cabinet' | 'category' | 'brand' | 'tag' | 'splice';
        values: string[];
    }>;
    month: number;
    sort: string;
    buyoutType?: 'fact' | 'expected';
    drrType?: 'orders' | 'buyouts';
}

interface FilterPanelProps {
    checkboxStates: CheckboxStates;
    onCheckboxChange: (key: keyof CheckboxStates) => (checked: boolean) => void;
    filters?: Filter[];
    orderings?: Ordering[];
    isLoadingFilters?: boolean;
    hasErrorFilters?: boolean;
    onFiltersChange?: (data: RnpFiltersData) => void;
}

const checkboxOptions = [
    {
        key: 'considerBuyoutPercent' as keyof CheckboxStates,
        label: 'Учесть % выкупа',
        tooltip: 'Доп. информация'
    }
];

export const FilterPanel: React.FC<FilterPanelProps> = ({ 
    checkboxStates, 
    onCheckboxChange,
    filters = [],
    orderings = [],
    isLoadingFilters = false,
    hasErrorFilters = false,
    onFiltersChange
}) => {

    const getCurrentMonth = () => {
        const now = new Date();
        const month = now.getMonth() + 1;
        return month.toString().padStart(2, '0');
    };

    const [companyValue, setCompanyValue] = useState("");
    const [monthValue, setMonthValue] = useState(getCurrentMonth());
    const [sortValue, setSortValue] = useState("");
    const [filterValue1, setFilterValue1] = useState("");
    const [filterValue2, setFilterValue2] = useState("");

    const cabinetFilter = filters.find(f => f.type === 'cabinet');
    const cabinetOptions = cabinetFilter?.values || [];

    const orderingLabels = orderings.map(o => o.label);

    const filterTypes = filters.map(f => f.label);

    const selectedFilter = filters.find(f => f.label === filterValue1);
    const selectedFilterValues = selectedFilter?.values || [];

    const months = [
        { value: "01", label: "Январь" },
        { value: "02", label: "Февраль" },
        { value: "03", label: "Март" },
        { value: "04", label: "Апрель" },
        { value: "05", label: "Май" },
        { value: "06", label: "Июнь" },
        { value: "07", label: "Июль" },
        { value: "08", label: "Август" },
        { value: "09", label: "Сентябрь" },
        { value: "10", label: "Октябрь" },
        { value: "11", label: "Ноябрь" },
        { value: "12", label: "Декабрь" }
    ];

    const monthOptions = months.map(m => m.label);
    
    const selectedMonthLabel = months.find(m => m.value === monthValue)?.label || "";

    const buildFiltersData = (): RnpFiltersData => {
        const activeFilters: Array<{ type: 'cabinet' | 'category' | 'brand' | 'tag' | 'splice'; values: string[] }> = [];

        if (companyValue) {
            activeFilters.push({
                type: 'cabinet',
                values: [companyValue]
            });
        }

        if (filterValue1 && filterValue2) {
            const filterTypeMap: Record<string, 'cabinet' | 'category' | 'brand' | 'tag' | 'splice'> = {
                'Кабинету': 'cabinet',
                'Категории': 'category',
                'Бренду': 'brand',
                'Тегу': 'tag',
                'Склейке': 'splice'
            };

            const filterType = filterTypeMap[filterValue1];
            if (filterType) {
                activeFilters.push({
                    type: filterType,
                    values: [filterValue2]
                });
            }
        }

        const selectedOrdering = orderings.find(o => o.label === sortValue);
        const sortType = selectedOrdering?.type || 'ordersSumRub';

        return {
            filters: activeFilters,
            month: monthValue ? parseInt(monthValue) : 10,
            sort: sortType,
            buyoutType: checkboxStates.considerBuyoutPercent ? 'expected' : 'fact',
            drrType: 'orders'
        };
    };

    useEffect(() => {
        if (onFiltersChange) {
            onFiltersChange(buildFiltersData());
        }
    }, [companyValue, monthValue, sortValue, filterValue1, filterValue2, checkboxStates.considerBuyoutPercent]);

    return (
        <div className={styles.container}>
            <div className={styles.selectsRow}>
                <Select
                    size="sm"
                    value={companyValue}
                    onChange={setCompanyValue}
                    options={cabinetOptions}
                    placeholder="Выберите кабинет"
                    width={190}
                    isLoading={isLoadingFilters && cabinetOptions.length === 0}
                    hasError={hasErrorFilters}
                />
                <Select
                    size="sm"
                    value={selectedMonthLabel}
                    onChange={(value) => {
                        const selectedMonth = months.find(m => m.label === value);
                        setMonthValue(selectedMonth?.value || "");
                    }}
                    options={monthOptions}
                    placeholder="Месяц"
                    width={80}
                />
            </div>
            <div className={styles.section}>
                <div className={styles.sectionTitle}>Сортировать по</div>
                <Select
                    size="sm"
                    value={sortValue}
                    onChange={setSortValue}
                    options={orderingLabels}
                    placeholder="Выберите сортировку"
                />
            </div>
            <div className={styles.section}>
                <div className={styles.sectionTitle}>Фильтровать по</div>
                <div className={styles.filterRow}>
                    <Select
                        size="sm"
                        value={filterValue1}
                        onChange={setFilterValue1}
                        options={filterTypes}
                        placeholder="Выберите"
                        width={136}
                    />
                    <Select
                        size="sm"
                        value={filterValue2}
                        onChange={setFilterValue2}
                        options={selectedFilterValues}
                        placeholder="Выберите"
                        width={136}
                    />
                </div>
            </div>
            {checkboxOptions.map((option) => (
                <div key={option.key} className={styles.checkboxOption}>
                    <Checkbox
                        size="sm"
                        checked={checkboxStates[option.key]}
                        onChange={onCheckboxChange(option.key)}
                    />
                    <div className={styles.checkboxLabel}>
                        {option.label}
                    </div>
                    <InfoTooltip text={option.tooltip} position="right"/>
                </div>
            ))}
        </div>
    );
};
