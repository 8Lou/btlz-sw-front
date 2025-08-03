import {motion} from "framer-motion";
import {Select} from "@/shared/ui/select/Select";
import React, {useEffect, useState} from "react";
import {useWorkspace} from "@/contexts/WorkspaceContext";
import {Filter} from "lucide-react";
import Modal from '@/shared/ui/modal/Modal';
import {russianColumnsNames} from "@/components/table/configs/russianColumnsNames";

interface TableControlPanelProps {
    pageName: string;
    buttons: React.ReactNode;
    selectedCabinetSid: string;
    setSelectedCabinetSid: (sid: string) => void;
    tableDataLength?: number;
    columns?: string[];
    hiddenColumns?: Set<string>;
    handleColumnToggle?: (column: string) => void;
}

export const HeaderTableControlPanel = ({
    pageName,
    buttons, 
    selectedCabinetSid, 
    setSelectedCabinetSid,
    tableDataLength,
    columns = [],
    hiddenColumns = new Set(),
    handleColumnToggle
}: TableControlPanelProps) => {
    const [collapsed, setCollapsed] = useState(false);
    const [isFilterPopupOpen, setIsFilterPopupOpen] = useState(false);
    const {workspace, error: workspaceError} = useWorkspace();

    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 25) setCollapsed(true);
            else setCollapsed(false);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleFilterButtonClick = () => {
        setIsFilterPopupOpen(!isFilterPopupOpen);
    };

    return (
        <>
            <motion.div
                className="fixed z-20 top-24 w-full"
                initial={false}
                animate={collapsed ? { height: 0, y: -25, opacity: 0 } : { height: 25, y: 0, opacity: 1 }}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
            >
                <div>
                    <div className="flex items-center gap-1">
                        <h1 className="text-2xl mx-4 font-semibold">{pageName}</h1>
                        {workspaceError && <span className="text-red-500">{workspaceError}</span>}
                    </div>
                </div>
                <div className="m-4 flex gap-4 justify-start">
                    <Select
                        variant="outline"
                        value={selectedCabinetSid}
                        onChange={(val: string) => {
                            setSelectedCabinetSid(val);
                        }}
                        options={workspace?.wbCabinet?.map(cab => cab.sid) || []}
                        renderOption={(sid: string) => {
                            const cab = workspace?.wbCabinet?.find(c => c.sid === sid);
                            return cab ? cab.name : sid;
                        }}
                        placeholder="Выберите кабинет"
                    />
                    <>
                        {buttons}
                    </>
                </div>
                {tableDataLength && tableDataLength > 0 && handleFilterButtonClick && (
                    <div
                        className="cursor-pointer m-4 text-blue-500 absolute top-12 right-4"
                        onClick={handleFilterButtonClick}>
                        <Filter size={16}/>
                    </div>
                )}
            </motion.div>
            <Modal
                isOpen={isFilterPopupOpen || false}
                onClose={() => handleFilterButtonClick?.()}
                title="Фильтр колонок"
            >
                <div className="flex flex-col space-y-6 max-h-[60vh] overflow-y-auto pr-2">
                    {Array.from({length: Math.ceil(columns.length / 10)}).map((_, groupIndex) => (
                        <div key={groupIndex} className="flex flex-col space-y-2">
                            {columns.slice(groupIndex * 10, (groupIndex + 1) * 10).map((column) => (
                                <label
                                    key={column}
                                    className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded"
                                >
                                    <input
                                        type="checkbox"
                                        checked={!hiddenColumns.has(column)}
                                        onChange={() => handleColumnToggle?.(column)}
                                        className="rounded text-blue-600 focus:ring-blue-500"
                                    />
                                    <span className="text-sm">
                                        {russianColumnsNames[column] || column}
                                    </span>
                                </label>
                            ))}
                        </div>
                    ))}
                </div>
            </Modal>
        </>
    )
}