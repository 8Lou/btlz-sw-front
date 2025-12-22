import React from 'react';
import styles from './TasksSection.module.scss';
import { formatDateToDDMM } from '@/utils/format';
import { ApiTaskItem } from '@/app/rnp/types';
import clsx from 'clsx';

interface TasksSectionProps {
  tasks?: ApiTaskItem[];
}

export const TasksSection: React.FC<TasksSectionProps> = ({ tasks }) => {
  const items = tasks && tasks.length > 0 ? tasks : [];
  const headerCount = items.length > 0 ? items.length : 0;
  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={clsx(styles.headerCell, styles.taskPlanHeader)}>
          План задач ({headerCount})
          <span className={styles.taskAdd}>Добавить задачу</span>
        </div>
        <div className={styles.headerCell}>Дата с</div>
        <div className={styles.headerCell}>Ответств.</div>
      </div>
      <div className={styles.taskList}>
        {items.map((task, rowIndex) => (
          <div key={rowIndex} className={styles.taskRow}>
            <div className={styles.taskTitle}>
              {task.hypothesis}
            </div>
            <div className={styles.taskInfo}>
              {formatDateToDDMM(task.date_from)}
            </div>
            <div>
              {task.staff || 'Имя сотрудника'}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
