import React from 'react';
import styles from './TasksSection.module.scss';

interface Task {
    title: string;
    deadline: string;
    assignee: string;
}

const tasks: Task[] = [
    { title: "Заменить фото", deadline: "12.06", assignee: "Алексей" },
    { title: "Заменить фото", deadline: "12.06", assignee: "Алексей" },
    { title: "Заменить фото", deadline: "12.06", assignee: "Алексей" },
    { title: "Заменить фото", deadline: "12.06", assignee: "Алексей" },
    { title: "Заменить фото", deadline: "12.06", assignee: "Алексей" }
];

export const TasksSection: React.FC = () => {
    return (
        <div className={styles.container}>
            <div className={styles.header}>
                План задач (100)
                <div className={styles.viewAll}>
                    Смотреть все
                </div>
            </div>
            {tasks.map((task, rowIndex) => (
                <div key={rowIndex} className={styles.taskRow}>
                    <div className={`${styles.taskColumn} ${styles.taskColumnWithBorder}`}>
                        <div className={styles.taskTitle}>{task.title}</div>
                        <div className={styles.taskInfo}>
                            до {task.deadline} / {task.assignee}
                        </div>
                    </div>
                    <div className={styles.taskColumn}>
                        <div className={styles.taskTitle}>{task.title}</div>
                        <div className={styles.taskInfo}>
                            до {task.deadline} / {task.assignee}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};
