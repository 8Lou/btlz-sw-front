import React from 'react';
import styles from './TasksSection.module.scss';
import { formatDateToDDMM } from '@/utils/format';
import { ApiTaskItem } from '@/app/rnp/types';
import clsx from 'clsx';
import { TruncatedTextWithTooltip } from '@/shared/ui/tooltip';

interface TasksSectionProps {
  tasks?: ApiTaskItem[];
}

export const TasksSection: React.FC<TasksSectionProps> = ({ tasks }) => {
  const items = tasks && tasks.length > 0 ? tasks : [];
  const headerCount = items.length > 0 ? items.length : 0;
  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={clsx(styles.headerCell, styles.indicatorHeader)}>Показатель</div>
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
            <div className={styles.taskIndicator}>
              <TruncatedTextWithTooltip text={task.indicator} position='bottom' />
            </div>
            <div className={styles.taskTitle}>
              <TruncatedTextWithTooltip text={task.hypothesis} position='bottom' />
            </div>
            <div className={styles.taskInfo}>
              <span>{formatDateToDDMM(task.date_from)}</span>
            </div>
            <div className={styles.taskStaff}>
              <TruncatedTextWithTooltip text={task.staff || 'Имя сотрудника'} position='bottom' />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
