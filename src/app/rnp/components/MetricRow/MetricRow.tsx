import React from 'react';
import styles from './MetricRow.module.scss';

interface MetricRowProps {
    title: string;
    labels: [string, string];
    values: [string, string];
    hasBorder?: boolean;
}

export const MetricRow: React.FC<MetricRowProps> = ({ 
    title, 
    labels, 
    values,
    hasBorder = true 
}) => {
    return (
        <div className={`${styles.row} ${hasBorder ? styles.rowBorderBottom : ''}`}>
            <div className={styles.titleCell}>
                <div className={styles.titleText}>
                    {title}
                </div>
            </div>
            <div className={styles.labelsColumn}>
                <div className={styles.labelTop}>
                    <div className={styles.labelText}>
                        {labels[0]}
                    </div>
                </div>
                <div className={styles.labelBottom}>
                    <div className={styles.labelText}>
                        {labels[1]}
                    </div>
                </div>
            </div>
            <div className={styles.valuesColumn}>
                <div className={styles.valueTop}>
                    <div className={styles.valueText}>
                        {values[0]}
                    </div>
                </div>
                <div className={styles.valueBottom}>
                    <div className={styles.valueText}>
                        {values[1]}
                    </div>
                </div>
            </div>
        </div>
    );
};


