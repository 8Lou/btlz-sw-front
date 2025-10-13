import React from 'react';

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
        <div className="max-h-[286px] text-xs h-full max-w-[964px] border-r border-[#78829D]">
            <div className="font-medium flex justify-between px-4 py-[13px] bg-[#F6B10033]">
                План задач (100)
                <div className="cursor-pointer text-[#762ADA]">
                    Смотреть все
                </div>
            </div>
            {tasks.map((task, rowIndex) => (
                <div key={rowIndex} className="flex justify-between">
                    <div className={`flex justify-between w-full px-4 py-2 border-r border-b border-[#DBDFE9]`}>
                        <div>{task.title}</div>
                        <div className="text-[#78829D]">
                            до {task.deadline} / {task.assignee}
                        </div>
                    </div>
                    <div className={`flex justify-between w-full px-4 py-2 border-b border-[#DBDFE9]`}>
                        <div>{task.title}</div>
                        <div className="text-[#78829D]">
                            до {task.deadline} / {task.assignee}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

