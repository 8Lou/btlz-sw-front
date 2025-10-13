import React from 'react';

interface ActionItem {
    actions: string[];
}

const actionItems: ActionItem[] = [
    { actions: ["1. Тест фото", "2. Запуск АРК 150р."] },
    { actions: ["1. Тест фото", "2. Запуск АРК 150р."] },
    { actions: ["1. Тест фото", "2. Запуск АРК 150р."] },
    { actions: ["1. Тест фото", "2. Запуск АРК 150р."] }
];

export const ActionsSection: React.FC = () => {
    return (
        <div className="max-h-[286px] mt-[1px] ml-3 h-full min-h-[206px] text-xs max-w-[964px] border-l border-[#78829D] flex flex-col">
            <div className="font-medium flex justify-between px-4 py-[13px] bg-[#17C65333]">
                Действия
            </div>
            <div className="flex justify-between flex-1">
                <div className="flex flex-1">
                    {actionItems.map((item, index) => (
                        <div 
                            key={index} 
                            className={`text-left w-[119px] h-full p-1 ${index === 0 ? 'border-r' : index < actionItems.length - 1 ? 'border-l border-r' : 'border-l'} border-[#DBDFE9] text-sm text-[#252F4A]`}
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

