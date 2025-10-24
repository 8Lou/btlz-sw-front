import React, { forwardRef, useState, useEffect } from 'react';
import InfoTooltip from "@/shared/ui/tooltip/InfoTooltip";
import Checkbox from "@/shared/ui/checkbox/Checkbox";
import Popover from "@/shared/ui/popover";
import popoverStyles from "@/shared/ui/popover/Popover.module.scss";
import styles from './PeriodTableHeader.module.scss';
import { CheckboxStates, DateData } from '../../types';
import SettingsIcon from "../../../../../public/images/icons/SettingsIcon";
import Button from "@/shared/ui/button/Button";

interface PeriodTableHeaderProps {
    checkboxStates: CheckboxStates;
    mockDatesData: DateData[];
    scrollRef: (el: HTMLDivElement | null) => void;
    onScroll: (e: React.UIEvent<HTMLDivElement>) => void;
    onCheckboxChange: (key: keyof CheckboxStates) => (checked: boolean) => void;
}

export const PeriodTableHeader = forwardRef<HTMLDivElement, PeriodTableHeaderProps>(({
    checkboxStates,
    mockDatesData,
    scrollRef,
    onScroll,
    onCheckboxChange
}, ref) => {
    const [isPopoverOpen, setIsPopoverOpen] = useState(false);
    const [tempCheckboxStates, setTempCheckboxStates] = useState<CheckboxStates>(checkboxStates);

    const checkboxOptions = [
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

    useEffect(() => {
        setTempCheckboxStates(checkboxStates);
    }, [checkboxStates]);

    const handleTempCheckboxChange = (key: keyof CheckboxStates) => (checked: boolean) => {
        setTempCheckboxStates(prev => ({
            ...prev,
            [key]: checked
        }));
    };

    const handleApply = () => {
        Object.keys(tempCheckboxStates).forEach(key => {
            if (tempCheckboxStates[key as keyof CheckboxStates] !== checkboxStates[key as keyof CheckboxStates]) {
                onCheckboxChange(key as keyof CheckboxStates)(tempCheckboxStates[key as keyof CheckboxStates]);
            }
        });
        setIsPopoverOpen(false);
    };

    const handleReset = () => {
        const resetState = {
            considerBuyoutPercent: false,
            showByDays: false,
            showActualDataCharts: false,
        };
        
        Object.keys(resetState).forEach(key => {
            onCheckboxChange(key as keyof CheckboxStates)(resetState[key as keyof CheckboxStates]);
        });

        setTempCheckboxStates(resetState);

        setIsPopoverOpen(false);
    };

    const handleClose = () => {
        setIsPopoverOpen(false);
    };

    return (
        <div ref={ref} className={styles.container}>
            <div
                ref={scrollRef}
                onScroll={onScroll}
                className={styles.scrollContainer}
            >
                <div className={styles.flexContainer}>
                    <div className={styles.stickyColumn}>
                        <div className={styles.stickyColumnContent}>
                            <div 
                                className={`${styles.headerRow} ${checkboxStates.showActualDataCharts ? styles.headerRowWithCharts : styles.headerRowWithoutCharts}`}
                            >
                                <div className={styles.headerTitle}>
                                    Показатели актуальные
                                </div>
                                <div className={styles.headerSettings}>
                                    <Popover
                                        customLeft={155}
                                        customTop={5}
                                        isOpen={isPopoverOpen}
                                        onClose={handleClose}
                                        position="bottom"
                                        content={
                                            <div>
                                                <div className={popoverStyles.popoverContent}>
                                                    <div className={popoverStyles.popoverOptions}>
                                                        {checkboxOptions.map((option) => (
                                                            <div key={option.key} className={popoverStyles.popoverOption}>
                                                                <Checkbox
                                                                    size="sm"
                                                                    checked={tempCheckboxStates[option.key]}
                                                                    onChange={handleTempCheckboxChange(option.key)}
                                                                />
                                                                <span className={popoverStyles.popoverLabel}>
                                                                {option.label}
                                                            </span>
                                                                <InfoTooltip text={option.tooltip} position="right"/>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className={popoverStyles.popoverButtons}>
                                                    <Button
                                                        variant="primary"
                                                        onClick={handleApply}
                                                    >
                                                        Применить
                                                    </Button>
                                                    <Button
                                                        variant="outline"
                                                        onClick={handleReset}
                                                    >
                                                        Сбросить
                                                    </Button>
                                                </div>
                                            </div>
                                        }
                                        triggerClassName={styles.settingVisibles}
                                    >
                                        <div className={styles.settingVisibles} onClick={() => {
                                            if (!isPopoverOpen) {
                                                setTempCheckboxStates(checkboxStates);
                                            }
                                            setIsPopoverOpen(!isPopoverOpen);
                                        }}>
                                            <SettingsIcon color="#762ADA"/>
                                            Настройка видимости
                                        </div>
                                    </Popover>
                                    <div className={styles.planDayHeader}>
                                        План день
                                        <InfoTooltip text="Доп. информация" position="bottom"/>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className={styles.scrollableColumns}>
                        <div className={`${styles.columnHeader} ${styles.planMonthColumn}`}>
                            План месяц
                            <InfoTooltip text="Доп. информация" position="bottom"/>
                        </div>
                        <div className={`${styles.columnHeader} ${styles.forecastColumn}`}>
                            Прогноз мес.
                            <InfoTooltip text="Доп. информация" position="bottom"/>
                        </div>
                        <div className={`${styles.columnHeader} ${styles.factMonthColumn}`}>
                            Факт месяц
                            <InfoTooltip text="Доп. информация" position="bottom"/>
                        </div>
                            <div className={`${styles.columnHeader} ${styles.chartColumn}`}>
                                График 30 дней
                                <InfoTooltip text="Доп. информация" position="bottom"/>
                            </div>
                        <div className={styles.spacer}/>
                        <div className={`${styles.columnHeader} ${styles.threeWeekColumn}`}>
                            3 Нед
                            <InfoTooltip text="Доп. информация" position="bottom"/>
                        </div>
                        <div className={`${styles.columnHeader} ${styles.oneWeekColumn}`}>
                            2 Нед
                            <InfoTooltip text="Доп. информация" position="bottom"/>
                        </div>
                        <div className={`${styles.columnHeader} ${styles.oneWeekColumn}`}>
                            1 Нед
                            <InfoTooltip text="Доп. информация" position="bottom"/>
                        </div>
                        <div className={`${styles.columnHeader} ${styles.dynamicWeekColumn}`}>
                            Дин. Нед.
                            <InfoTooltip text="Доп. информация" position="bottom"/>
                        </div>
                        {checkboxStates.showByDays && (
                            <>
                                <div className={styles.daysSpacer}/>
                                {mockDatesData.map((dateItem, dateIndex) => (
                                    <div
                                        key={dateIndex}
                                        className={`${styles.dateColumn} ${dateIndex !== mockDatesData.length - 1 ? styles.dateColumnWithBorder : ''}`}
                                        style={{ backgroundColor: dateItem.headerBg }}
                                    >
                                        {dateItem.date}
                                        <InfoTooltip text="Доп. информация" position="bottom"/>
                                    </div>
                                ))}
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
});

PeriodTableHeader.displayName = 'PeriodTableHeader';
