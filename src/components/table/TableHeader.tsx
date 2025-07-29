import React from "react";
import {ChevronDown, ChevronsUpDown, ChevronUp, X} from "lucide-react";
import {russianColumnsNames} from "@/components/table/configs/russianColumnsNames";
import {summableColumns} from "@/components/table/configs/summableColumns";
import {TableHeaderProps} from "@/components/table/types/types";

export function TableHeader({
                                // columns,
                                visibleColumns,
                                editMode,
                                isAllSelected,
                                isPartiallySelected,
                                onSelectAll,
                                onSort,
                                sortConfig,
                                selectedColumns,
                                isSelected,
                                getColumnBackgroundColor,
                                getColumnColor,
                                // hoveredCol,
                                // setHoveredCol,
                                handleColumnClick,
                                handleColumnMouseDown,
                                handleColumnMouseEnter,
                                handleRowNumberClick,
                                isDragging,
                                setIsDragging,
                                setInitialSelection,
                                setSelectionStart,
                                setSelectionEnd,
                                // toggleColumns,
                                // hiddenColumns,
                                // toggleColumnVisibility,
                                totals,
                                lastAddedRowIdx,
                                handleCancelAddRow
                            }: TableHeaderProps) {
    const getSortIcon = (column: string) => {
        if (sortConfig.key !== column) return <ChevronsUpDown size={15}/>;
        return sortConfig.direction === "asc" ? (
            <ChevronUp size={15}/>
        ) : sortConfig.direction === "desc" ? (
            <ChevronDown size={15}/>
        ) : (
            <ChevronsUpDown size={15}/>
        );
    };

    return (
        <thead className="text-gray-800 bg-white sticky top-0 z-10">
        {!editMode && <tr className="select-none font-semibold">
            <td
                className={`px-3 py-2 whitespace-nowrap bg-gray-50  cursor-pointer select-none`}
                onMouseDown={(e) => {
                    if (e.button === 0) {
                        e.preventDefault();
                        setIsDragging(true);
                        const point = {row: -1, col: -1};
                        setInitialSelection(point);
                        setSelectionStart({row: -1, col: 0});
                        setSelectionEnd({row: -1, col: visibleColumns.length - 1});
                    }
                }}
                onMouseEnter={() => {
                    if (isDragging) {
                        setSelectionEnd({row: -1, col: visibleColumns.length - 1});
                    }
                }}
                onClick={(e) => handleRowNumberClick(-1, e)}
            >
                Итого
            </td>
            {visibleColumns.map((col, idx) => (
                <td
                    key={idx}
                    className={`px-3 py-2 whitespace-nowrap cursor-pointer
                    }`}
                    onMouseDown={(e) => {
                        if (e.button === 0) {
                            e.preventDefault();
                            setIsDragging(true);
                            const point = {row: -1, col: idx};
                            setInitialSelection(point);
                            setSelectionStart({row: -1, col: idx});
                            setSelectionEnd({row: -1, col: idx});
                        }
                    }}
                    onMouseEnter={() => handleColumnMouseEnter(idx)}
                    onClick={(e) => handleColumnClick(idx, e)}
                    onDoubleClick={(e) => handleColumnClick(idx, e)}
                >
                    {summableColumns.includes(col)
                        ? totals[col]?.toLocaleString('ru-RU', {
                            maximumFractionDigits: 2
                        })
                        : ''}
                </td>
            ))}
        </tr>}
        {/*{toggleColumns.length > 0 && (*/}
        {/*    <tr className="select-none shadow-[inset_0_-1px_0_#d1d5db]">*/}
        {/*        <th className="px-3 py-2 whitespace-nowrap bg-gray-50 "></th>*/}
        {/*        {columns.map((col, idx) => {*/}
        {/*            const toggleConfig = toggleColumns.find((tc) => tc.column === col);*/}
        {/*            return (*/}
        {/*                <th key={idx} className="px-3 py-2 whitespace-nowrap">*/}
        {/*                    {toggleConfig && (*/}
        {/*                        <Button*/}
        {/*                            onClick={() => toggleColumnVisibility(col, toggleConfig.hideColumns)}*/}
        {/*                            variant="outline"*/}
        {/*                            size="sm"*/}
        {/*                        >*/}
        {/*                            {(toggleConfig.hideColumns*/}
        {/*                                    ? [...toggleConfig.hideColumns, col]*/}
        {/*                                    : [col]*/}
        {/*                            ).every((c) => hiddenColumns.has(c)) ? (*/}
        {/*                                <Plus size={10}/>*/}
        {/*                            ) : (*/}
        {/*                                <Minus size={10}/>*/}
        {/*                            )}*/}
        {/*                        </Button>*/}
        {/*                    )}*/}
        {/*                </th>*/}
        {/*            );*/}
        {/*        })}*/}
        {/*    </tr>*/}
        {/*)}*/}
        <tr className="select-none shadow-[inset_0_-1px_0_#d1d5db]">
            {editMode && (
                <th className="w-[20px] px-3 py-2 bg-gray-50">
                    <div className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            checked={isAllSelected}
                            ref={(input) => {
                                if (input) {
                                    input.indeterminate = isPartiallySelected;
                                }
                            }}
                            onChange={(e) => onSelectAll(e.target.checked)}
                            className="cursor-pointer rounded text-blue-600 focus:ring-blue-500"
                        />
                        {lastAddedRowIdx !== null && (
                          <button
                            type="button"
                            onClick={handleCancelAddRow}
                            className="cursor-pointer ml-3 text-gray-400 hover:text-red-500 text-lg"
                            title="Отменить добавление строки"
                          >
                            <X size={16}/>
                          </button>
                        )}
                    </div>
                </th>
            )}
            <th
                className={`relative w-[20px] px-3 py-2 whitespace-nowrap bg-gray-50 cursor-pointer select-none ${
                    isSelected(-2, -1) ? "ring-blue-500 bg-blue-100 text-blue-700" : ""
                }`}
                onMouseDown={(e) => {
                    if (e.button === 0) {
                        e.preventDefault();
                        setIsDragging(true);
                        const point = {row: -2, col: -1};
                        setInitialSelection(point);
                        setSelectionStart({row: -2, col: 0});
                        setSelectionEnd({row: -2, col: visibleColumns.length - 1});
                    }
                }}
                onMouseEnter={() => {
                    if (isDragging) {
                        setSelectionEnd({row: -2, col: visibleColumns.length - 1});
                    }
                }}
                onClick={(e) => handleRowNumberClick(-2, e)}
            >
                №
            </th>
            {visibleColumns.map((col, idx) => (
                <th
                    key={idx}
                    onMouseEnter={() => handleColumnMouseEnter(idx)}
                    onMouseDown={(e) => handleColumnMouseDown(idx, e)}
                    onClick={(e) => handleColumnClick(idx, e)}
                    onDoubleClick={(e) => handleColumnClick(idx, e)}
                    className={`min-w-[100px] relative p-3 whitespace-nowrap group ${getColumnBackgroundColor(col)} ${
                        selectedColumns.has(col)
                            ? "border-2 border-yellow-500 text-yellow-700"
                            : isSelected(-2, idx)
                                ? "ring-2 ring-blue-500 bg-blue-200 text-blue-800 font-bold"
                                : getColumnColor(col)
                    }`}
                >
                    <div className="max-w-[100px] w-full flex items-center break-words whitespace-pre-line text-center">
                        {/* <div className="relative mb-1">
                            <Info
                                size={15}
                                className="cursor-help"
                                onMouseEnter={() => setHoveredCol(idx)}
                                onMouseLeave={() => setHoveredCol(null)}
                            />
                            {hoveredCol === idx && russianColumnsDescriptions[col] && (
                                <Tooltip text={russianColumnsDescriptions[col]} />
                            )}
                        </div> */}
                        <span className="break-words w-full">
                            {russianColumnsNames[col] || col}
                        </span>
                        <span
                            className="text-xs cursor-pointer rounded-xl opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={(e) => {
                                e.stopPropagation();
                                if (isDragging) return;
                                onSort(col);
                            }}
                        >
                            {getSortIcon(col)}
                        </span>
                    </div>
                </th>
            ))}
        </tr>
        </thead>
    );
}
