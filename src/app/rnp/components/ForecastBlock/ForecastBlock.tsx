import React from 'react';
import styles from './ForecastBlock.module.scss';

interface ForecastData {
    values: [string, string];
    percent: [string, string];
    colors: [string, string];
}

interface ForecastBlockProps {
    data: ForecastData[];
}

export const ForecastBlock: React.FC<ForecastBlockProps> = ({ data }) => {
    return (
        <div className={styles.container}>
            {data.map((mock, index) => (
                <div key={index} className={`${styles.row} ${index !== data.length - 1 ? styles.rowBorderBottom : ''}`}>
                    <div className={styles.valuesColumn}>
                        <div className={styles.valueTop}>
                            <div className={styles.valueText}>
                                {mock.values[0]}
                            </div>
                        </div>
                        <div className={styles.valueBottom}>
                            <div className={styles.valueText}>
                                {mock.values[1]}
                            </div>
                        </div>
                    </div>
                    <div className={styles.percentColumn}>
                        <div className={styles.percentTop}>
                            <div className={styles.percentText} style={{color: mock.colors[0]}}>
                                {mock.percent[0]}
                            </div>
                        </div>
                        <div className={styles.percentBottom}>
                            <div className={styles.percentText} style={{color: mock.colors[1]}}>
                                {mock.percent[1]}
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};
