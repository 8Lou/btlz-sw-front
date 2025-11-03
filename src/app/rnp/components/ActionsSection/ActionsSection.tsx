import React from 'react';
import styles from './ActionsSection.module.scss';

interface ApiActionLogItem {
    date: string | Date;
    actionLog: string[];
}

interface ActionsSectionProps {
    actionLog?: ApiActionLogItem[];
}

const ActionsSection: React.FC<ActionsSectionProps> = ({ actionLog }) => {
    const columns = actionLog && actionLog.length > 0 ? actionLog : [];
    return (
        <div className={styles.container}>
            <div className={styles.header}>
                Действия
            </div>
            <div className={styles.content}>
                <div className={styles.columns}>
                    {columns.map((item, index) => (
                        <div 
                            key={index}
                            className={`${styles.column} ${index === 0 ? styles.columnBorderRight : index < columns.length - 1 ? `${styles.columnBorderLeft} ${styles.columnBorderRight}` : styles.columnBorderLeft}`}
                        >
                            <div><strong>{String(item.date)}</strong></div>
                            {item.actionLog.map((action, actionIndex) => (
                                <div key={actionIndex}>{action}</div>
                            ))}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export { ActionsSection };
