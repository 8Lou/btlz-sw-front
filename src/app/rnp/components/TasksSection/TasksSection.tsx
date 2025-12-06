import React from 'react';
import styles from './TasksSection.module.scss';
import { formatDateToDDMM } from '@/utils/format';
import { ApiTaskItem } from '@/app/rnp/types';

interface TasksSectionProps {
  tasks?: ApiTaskItem[];
}

export const TasksSection: React.FC<TasksSectionProps> = ({ tasks }) => {
  const items = tasks && tasks.length > 0 ? tasks : [];
  const headerCount = items.length > 0 ? items.length : 0;
  return (
    <div className={styles.container}>
      <div className={styles.header}>
        План задач ({headerCount})<div className={styles.viewAll}>Смотреть все</div>
      </div>
      {items.map((task, rowIndex) => (
        <div key={rowIndex} className={styles.taskRow}>
          <div className={`${styles.taskColumn} ${styles.taskColumnWithBorder}`}>
            <div className={styles.taskTitle}>{task.hypothesis}</div>
            <div className={styles.taskInfo}>
              до {formatDateToDDMM(task.date_from)} / {task.staff || 'Имя сотрудника'}
            </div>
          </div>
          <div className={styles.taskColumn}>
            <div className={styles.taskTitle}>{task.hypothesis}</div>
            <div className={styles.taskInfo}>
              до {formatDateToDDMM(task.date_from)} / {task.staff || 'Имя сотрудника'}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
