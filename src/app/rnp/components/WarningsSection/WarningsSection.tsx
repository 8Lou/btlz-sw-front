import React from 'react';
import styles from './WarningsSection.module.scss';
import clsx from 'clsx';
import { TruncatedTextWithTooltip } from '@/shared/ui/tooltip';

interface WarningItem {
    problem: string;
    indicator: string;
}

interface WarningSectionProps {
    warnings?: Array<WarningItem>;
}

const defaultWarningItems: WarningItem[] = [
    { problem: "Нет данных", indicator: "" },
];

export const WarningsSection: React.FC<WarningSectionProps> = ({ warnings }) => {
    const items = (warnings && warnings.length > 0) ? warnings : defaultWarningItems;
    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div className={clsx(styles.warningCell, styles.headerCell)}>
                    Показатель
                </div>
                <div className={clsx(styles.warningCell, styles.headerCell)}>
                    Проблема
                </div>
            </div>
            <div className={styles.warningsList}>
                {items.map((item, index) => (
                    <div key={index} className={styles.warningRow}>
                        <div className={clsx(styles.warningCell, styles.warningIndicator)}>
                            {item.indicator}
                        </div>
                        <div className={styles.warningCell}>
                            <TruncatedTextWithTooltip text={item.problem} position='bottom' />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
