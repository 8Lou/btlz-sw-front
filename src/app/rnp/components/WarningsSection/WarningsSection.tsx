import React from 'react';
import styles from './WarningsSection.module.scss';

interface WarningSectionProps {
    showActualDataCharts: boolean;
}

const warningItems = [
    "Lorem ipsum dolor sit amet consectetur. Pretium tortor enim eu faucibus nunc vel morbi eget",
    "Lorem ipsum dolor sit amet consectetur. Pretium tortor enim eu faucibus nunc vel morbi eget",
    "Lorem ipsum dolor sit amet consectetur. Pretium tortor enim eu faucibus nunc vel morbi eget",
    "Lorem ipsum dolor sit amet consectetur. Pretium tortor enim eu faucibus nunc vel morbi eget",
    "Lorem ipsum dolor sit amet consectetur. Pretium tortor enim eu faucibus nunc vel morbi eget"
];

export const WarningsSection: React.FC<WarningSectionProps> = ({ showActualDataCharts }) => {
    return (
        <div className={`${styles.container} ${showActualDataCharts ? styles.containerFullWidth : styles.containerFixedWidth}`}>
            <div className={styles.header}>
                Точки роста
                <div className={styles.viewAll}>
                    Смотреть все
                </div>
            </div>
            {warningItems.map((item, index) => (
                <div key={index} className={styles.warningRow}>
                    <div className={`${styles.warningCell} ${styles.warningCellWithRightBorder} ${index < warningItems.length - 1 ? styles.warningCellWithBottomBorder : ''}`}>
                        {item}
                    </div>
                    <div className={`${styles.warningCell} ${index < warningItems.length - 1 ? styles.warningCellWithBottomBorder : ''}`}>
                        {item}
                    </div>
                </div>
            ))}
        </div>
    );
};
