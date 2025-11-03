import React from 'react';
import styles from './WarningsSection.module.scss';

interface WarningSectionProps {
    showActualDataCharts: boolean;
    warnings?: string[];
}

const defaultWarningItems = [
    "Нет данных",
];

export const WarningsSection: React.FC<WarningSectionProps> = ({ showActualDataCharts, warnings }) => {
    const items = (warnings && warnings.length > 0) ? warnings : defaultWarningItems;
    return (
        <div className={`${styles.container} ${showActualDataCharts ? styles.containerFullWidth : styles.containerFixedWidth}`}>
            <div className={styles.header}>
                Точки роста
                <div className={styles.viewAll}>
                    Смотреть все
                </div>
            </div>
            {items.map((item, index) => (
                <div key={index} className={styles.warningRow}>
                    <div className={`${styles.warningCell} ${styles.warningCellWithRightBorder} ${index < items.length - 1 ? styles.warningCellWithBottomBorder : ''}`}>
                        {item}
                    </div>
                    <div className={`${styles.warningCell} ${index < items.length - 1 ? styles.warningCellWithBottomBorder : ''}`}>
                        {item}
                    </div>
                </div>
            ))}
        </div>
    );
};
