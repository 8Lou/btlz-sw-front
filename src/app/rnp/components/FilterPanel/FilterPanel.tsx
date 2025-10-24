import React, { useState } from 'react';
import {Select} from "@/shared/ui/select/Select";
import Checkbox from "@/shared/ui/checkbox/Checkbox";
import InfoTooltip from "@/shared/ui/tooltip/InfoTooltip";
import { CheckboxStates } from '../../types';
import styles from './FilterPanel.module.scss';

interface FilterPanelProps {
    checkboxStates: CheckboxStates;
    onCheckboxChange: (key: keyof CheckboxStates) => (checked: boolean) => void;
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
    onCheckboxChange 
}) => {
    const [companyValue, setCompanyValue] = useState("ООО СМАРТ ХАУС");
    const [monthValue, setMonthValue] = useState("Июнь");
    const [sortValue, setSortValue] = useState("Заказы, ₽");
    const [filterValue1, setFilterValue1] = useState("Тег");
    const [filterValue2, setFilterValue2] = useState("Выберите");

    return (
        <div className={styles.container}>
            <div className={styles.selectsRow}>
                <Select
                    size="sm"
                    value={companyValue}
                    onChange={setCompanyValue}
                    options={["ООО СМАРТ ХАУС", "ООО РОМАШКА", "ООО КВАРТИРА"]}
                    width={190}
                />
                <Select
                    size="sm"
                    value={monthValue}
                    onChange={setMonthValue}
                    options={["Июнь", "Май", "Апрель"]}
                    width={80}
                />
            </div>
            <div className={styles.section}>
                <div className={styles.sectionTitle}>Сортировать по</div>
                <Select
                    size="sm"
                    value={sortValue}
                    onChange={setSortValue}
                    options={["Заказы, ₽"]}
                />
            </div>
            <div className={styles.section}>
                <div className={styles.sectionTitle}>Фильтровать по</div>
                <div className={styles.filterRow}>
                    <Select
                        size="sm"
                        value={filterValue1}
                        onChange={setFilterValue1}
                        options={["Тег"]}
                        width={136}
                    />
                    <Select
                        size="sm"
                        value={filterValue2}
                        onChange={setFilterValue2}
                        options={["Выберите"]}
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
