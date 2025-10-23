import React from 'react';
import styles from './ActionsSection.module.scss';

interface ActionItem {
    actions: string[];
}

const actionItems: ActionItem[] = [
    { actions: ["1. Тест фото", "2. Запуск АРК 150р."] },
    { actions: ["1. Тест фото", "2. Запуск АРК 150р."] },
    { actions: ["1. Тест фото", "2. Запуск АРК 150р."] },
    { actions: ["1. Тест фото", "2. Запуск АРК 150р."] }
];

const ActionsSection: React.FC = () => {
    return (
        <div className={styles.container}>
            <div className={styles.header}>
                Действия
            </div>
            <div className={styles.content}>
                <div className={styles.columns}>
                    {actionItems.map((item, index) => (
                        <div 
                            key={index}
                            className={`${styles.column} ${index === 0 ? styles.columnBorderRight : index < actionItems.length - 1 ? `${styles.columnBorderLeft} ${styles.columnBorderRight}` : styles.columnBorderLeft}`}
                        >
                            {item.actions.map((action, actionIndex) => (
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
