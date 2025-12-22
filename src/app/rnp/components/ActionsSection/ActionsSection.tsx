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
          <span className={styles.actionAdd}>Записать действия</span>
        </div>
        <div className={styles.content}>
          <div className={styles.columns}>
            {columns.map((item, index) => (
              <div key={index} className={`${styles.column} ${styles.columnBorderRight}`}>
                {item.actionLog.map((action, actionIndex) => (
                  <div key={actionIndex}>• {action}</div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
};

export { ActionsSection };
