import React from 'react';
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
        <div className={styles.container}>
            <div className={styles.selectsRow}>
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
            <div className={styles.section}>
                <div className={styles.sectionTitle}>Сортировать по</div>
                <Select
                    size="sm"
                    value="Заказы, ₽"
                    onChange={() => {}}
                    options={["Заказы, ₽"]}
                />
            </div>
            <div className={styles.section}>
                <div className={styles.sectionTitle}>Фильтровать по</div>
                <div className={styles.filterRow}>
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
