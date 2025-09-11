import {motion} from "framer-motion";
import {Select} from "@/shared/ui/select/Select";
import React, {useEffect, useState} from "react";
import {useWorkspace} from "@/contexts/WorkspaceContext";
import {Settings} from "lucide-react";
import Modal from '@/shared/ui/modal/Modal';
import Spinner from "@/shared/ui/spinner/Spinner";
import {TableControlPanelProps} from "@/components/table/types/types";

export const HeaderTableControlPanel = ({
                                            pageName,
                                            buttons,
                                            filters,
                                            selectedCabinetSid,
                                            setSelectedCabinetSid,
                                            tableDataLength = 0,
                                            columns = [],
                                            hiddenColumns = new Set(),
                                            handleColumnToggle,
                                            workspaceError,
                                            russianColumnsNames,
                                            itemsPerPage = 100,
                                            setItemsPerPage,
                                            productImage,
                                            productName
                                        }: TableControlPanelProps) => {
    const [collapsed, setCollapsed] = useState(false);
    const [isFilterPopupOpen, setIsFilterPopupOpen] = useState(false);
    const {workspace} = useWorkspace();

    useEffect(() => {
        try {
            const savedSid = localStorage.getItem('wb:lastSid');
            if (savedSid && !selectedCabinetSid) {
                setSelectedCabinetSid(savedSid);
            }
        } catch (e) {
            console.warn('Failed to restore cabinet sid from localStorage:', e);
        }
    }, [selectedCabinetSid, setSelectedCabinetSid]);

    useEffect(() => {
        if (workspace?.wbCabinet && workspace.wbCabinet.length > 0 && !selectedCabinetSid) {
            const firstCabinetSid = workspace.wbCabinet[0].sid;
            setSelectedCabinetSid(firstCabinetSid);

            try {
                localStorage.setItem('wb:lastSid', String(firstCabinetSid));
            } catch (e) {
                console.warn('Failed to save cabinet sid to localStorage:', e);
            }
        }
    }, [workspace, selectedCabinetSid, setSelectedCabinetSid]);

    useEffect(() => {
        if (selectedCabinetSid) {
            try {
                localStorage.setItem('wb:lastSid', String(selectedCabinetSid));
            } catch (e) {
                console.warn('Failed to save cabinet sid to localStorage:', e);
            }
        }
    }, [selectedCabinetSid]);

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
                animate={collapsed ? {height: 0, y: -25, opacity: 0} : {height: 25, y: 0, opacity: 1}}
                transition={{type: "spring", stiffness: 500, damping: 30}}
            >
                <div className="mx-6 bg-white rounded-lg shadow-lg border border-gray-100">
                    <div className="ml-4 mt-4 flex items-center gap-4">
                        <div className="flex items-center gap-1">
                            <h1 className="text-2xl font-semibold">{pageName}</h1>
                            {workspaceError && <span className="text-red-500">{workspaceError}</span>}
                        </div>
                        {productImage && productName && (
                            <div className="flex items-center gap-3">
                                <img
                                    src={productImage + 'images/c246x328/1.webp'}
                                    alt="Товар"
                                    className="w-12 h-12 object-cover rounded border border-gray-200"
                                />
                                <span className="text-lg font-medium text-gray-700">{productName}</span>
                            </div>
                        )}
                    </div>
                    <div className="m-4 flex gap-4 justify-start">
                        {!workspace ? (
                            <Spinner size="8" color="blue-500"/>
                        ) : (
                            <Select
                                variant="outline"
                                value={String(selectedCabinetSid)}
                                onChange={(val: string) => {
                                    setSelectedCabinetSid(val);
                                }}
                                options={workspace?.wbCabinet?.map(cab => String(cab.sid)) || []}
                                renderOption={(sid: string) => {
                                    const cab = workspace?.wbCabinet?.find(c => String(c.sid) === sid);
                                    return cab ? cab.name : sid;
                                }}
                                placeholder="Выберите кабинет"
                            />
                        )}
                        {setItemsPerPage && (
                            <Select
                                variant="outline"
                                value={String(itemsPerPage)}
                                onChange={(val: string) => {
                                    setItemsPerPage(Number(val));
                                }}
                                options={['10', '50', '100', '500']}
                                renderOption={(val: string) => `${val} товаров`}
                                placeholder="Товаров на странице"
                            />
                        )}
                        <>
                            {buttons}
                        </>
                    </div>
                    {filters}
                    {tableDataLength > 0 && handleFilterButtonClick && (
                        <div
                            className="flex text-center gap-2 items-center cursor-pointer m-4 text-blue-500 absolute top-14 right-6"
                            onClick={handleFilterButtonClick}>
                            <Settings size={16}/>
                            Настроить колонки
                        </div>
                    )}
                </div>
            </motion.div>
            <Modal
                isOpen={isFilterPopupOpen || false}
                onClose={() => handleFilterButtonClick?.()}
                title="Настройка колонок"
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
                                        {!(russianColumnsNames) || russianColumnsNames[column] || column}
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