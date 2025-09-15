import React from "react";
import {ChevronDown, ChevronsUpDown, ChevronUp, X} from "lucide-react";
import {TableHeaderProps} from "@/components/table/types/types";
import {Tooltip} from "@/shared/ui/tooltip/Tooltip";
import {isGroupedColumn} from "@/app/unit/table-configs/columnGroups";
import "./styles/grouped-columns.css";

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
                                getColumnColor,
                                hoveredCol,
                                setHoveredCol,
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
                                handleCancelAddRow,
                                russianColumnsNames,
                                russianColumnsDescriptions,
                                summableColumns,
                                total,
                                columnGroups,
                                isBlockBoundary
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

    const limitLineBreaks = (text: string, maxLines: number = 3) => {
        if (!text) return text;
        
        const lines = text.split('\n');
        if (lines.length <= maxLines) return text;
        
        return lines.slice(0, maxLines).join('\n');
    };

    return (
        <thead className="text-gray-800 bg-white sticky top-0 z-50 border border-gray-200 text-xs">
        {columnGroups && columnGroups.length > 0 && (
            <tr className="select-none border-b border-gray-200">
                {editMode && (
                    <th rowSpan={2} className="w-[20px] px-3 py-2 bg-gray-50 border-r border-gray-200"></th>
                )}
                <th rowSpan={2} className="w-[20px] px-3 py-2 whitespace-nowrap bg-gray-50 border-r border-gray-200 sticky left-0 top-0 z-50 shadow-lg">№</th>
                {columnGroups.map((group, groupIdx) => (
                    group.type === 'group' ? (
                        <th
                            key={`group-${groupIdx}`}
                            colSpan={group.span}
                            className={`px-3 py-2 text-center font-semibold ${group.color || 'bg-gray-100'} grouped-column-header ${
                                isBlockBoundary && isBlockBoundary(group.columns[group.columns.length - 1])
                                    ? 'border-r-1 border-black'
                                    : 'border-r border-gray-200'
                            }`}
                        >
                            {group.title}
                        </th>
                    ) : (
                        <th
                            key={`single-${groupIdx}`}
                            rowSpan={2}
                            className={`relative px-2 py-1 text-center font-semibold ${isGroupedColumn(group.columns[0]) ? 'grouped-column-header' : 'regular-column-header'} group ${
                                isBlockBoundary && isBlockBoundary(group.columns[0])
                                    ? 'border-r-1 border-black'
                                    : 'border-r border-gray-200'
                            } ${
                                selectedColumns.has(group.columns[0])
                                    ? "border-2 border-yellow-500 text-yellow-700"
                                    : getColumnColor(group.columns[0])
                            } ${
                                group.columns[0] === '№' ? 'sticky left-0 top-0 z-50 bg-white shadow-lg' :
                                group.columns[0] === 'basket' ? 'sticky left-[43px] top-0 z-50 bg-green-100 shadow-lg' :
                                group.columns[0] === 'nmId' ? 'sticky left-[89px] top-0 z-50 bg-green-100 shadow-lg ' : ''
                            }`}
                            onMouseEnter={() => handleColumnMouseEnter(visibleColumns.indexOf(group.columns[0]))}
                            onMouseDown={(e) => handleColumnMouseDown(visibleColumns.indexOf(group.columns[0]), e)}
                            onClick={(e) => handleColumnClick(visibleColumns.indexOf(group.columns[0]), e)}
                            onDoubleClick={(e) => handleColumnClick(visibleColumns.indexOf(group.columns[0]), e)}
                        >
                            <div className={`cursor-pointer flex flex-col justify-center items-center break-words whitespace-pre-line text-center relative ${isGroupedColumn(group.columns[0]) ? 'grouped-column-container' : 'regular-column-container'} w-full py-1`}>
                                <span 
                                    className={`break-words ${isGroupedColumn(group.columns[0]) ? 'grouped-column-text' : 'regular-column-text'} w-fit`}
                                    onMouseEnter={() => setHoveredCol(visibleColumns.indexOf(group.columns[0]))}
                                    onMouseLeave={() => setHoveredCol(null)}
                                >
                                    {isGroupedColumn(group.columns[0]) 
                                        ? limitLineBreaks(String(!(russianColumnsNames) || russianColumnsNames[group.columns[0]] || group.columns[0]), 2)
                                        : limitLineBreaks(String(!(russianColumnsNames) || russianColumnsNames[group.columns[0]] || group.columns[0]))
                                    }
                                </span>
                                
                                {hoveredCol === visibleColumns.indexOf(group.columns[0]) && russianColumnsDescriptions?.[group.columns[0]] && (
                                    <Tooltip text={russianColumnsDescriptions[group.columns[0]]} />
                                )}
                            </div>
                            <span
                                className="text-sm cursor-pointer rounded-xl opacity-0 group-hover:opacity-100 transition-opacity absolute bottom-0 right-0 shadow-sm p-1 z-10"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    if (isDragging) return;
                                    onSort(group.columns[0]);
                                }}
                            >
                                {getSortIcon(group.columns[0])}
                            </span>
                        </th>
                    )
                ))}
            </tr>
        )}
        {total && !editMode && <tr className="select-none font-semibold border-b border-gray-200">
            <td
                className={`px-3 py-2 whitespace-nowrap bg-gray-50 cursor-pointer select-none border-r border-gray-200`}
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
                    className={`px-2 py-1 whitespace-nowrap cursor-pointer min-w-[40px] max-w-[80px] ${
                        isBlockBoundary && isBlockBoundary(col)
                            ? 'border-r-1 border-black'
                            : 'border-r border-gray-200'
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
                    {summableColumns?.includes(col)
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
        <tr className="select-none shadow-[inset_0_-1px_0_#d1d5db] border-b border-gray-200">
            {(!columnGroups || columnGroups.length === 0) && editMode && (
                <th className="w-[20px] px-3 py-2 bg-gray-50 border-r border-gray-200">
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
                            className="cursor-pointer ml-3 text-gray-400 hover:text-red-500 text-sm"
                            title="Отменить добавление строки"
                          >
                            <X size={16}/>
                          </button>
                        )}
                    </div>
                </th>
            )}
            {(!columnGroups || columnGroups.length === 0) && (
                <th
                    className={`w-[20px] px-3 py-2 whitespace-nowrap bg-gray-50 cursor-pointer select-none border-r border-gray-200 sticky left-0 z-50 shadow-lg ${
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
            )}
            {columnGroups && columnGroups.length > 0 ? (
                visibleColumns.map((col, idx) => {
                    const group = columnGroups.find(g => g.columns.includes(col));
                    
                    if (group && group.type === 'single') {
                        return null;
                    }
                    
                    return (
                        <th
                            key={idx}
                            onMouseEnter={() => handleColumnMouseEnter(idx)}
                            onMouseDown={(e) => handleColumnMouseDown(idx, e)}
                            onClick={(e) => handleColumnClick(idx, e)}
                            onDoubleClick={(e) => handleColumnClick(idx, e)}
                            className={`relative group ${isGroupedColumn(col) ? 'grouped-column-header' : 'regular-column-header'} min-h-[40px] ${
                                isBlockBoundary && isBlockBoundary(col)
                                    ? 'border-r-1 border-black'
                                    : 'border-r border-gray-200'
                            } ${
                                selectedColumns.has(col)
                                    ? "border-2 border-yellow-500 text-yellow-700"
                                    : isSelected(-2, idx)
                                        ? "ring-2 ring-blue-500 bg-blue-200 text-blue-800 font-bold"
                                        : getColumnColor(col)
                            } ${
                            col === '№' ? 'sticky left-0 top-0 z-50 bg-white shadow-lg' :
                            col === 'basket' ? 'sticky left-[43px] top-0 z-50 bg-green-100 shadow-lg' :
                            col === 'nmId' ? 'sticky left-[89px] top-0 z-50 bg-green-100 shadow-lg ' : ''
                            }`}
                        >
                            <div 
                                className={`cursor-pointer flex flex-col justify-center items-center break-words whitespace-pre-line text-center relative ${isGroupedColumn(col) ? 'grouped-column-container' : 'regular-column-container'} min-h-[40px] py-1`}
                            >
                                <span 
                                    className={`break-words ${isGroupedColumn(col) ? 'grouped-column-text' : 'regular-column-text'}`}
                                    onMouseEnter={() => setHoveredCol(idx)}
                                    onMouseLeave={() => setHoveredCol(null)}
                                >
                                    {isGroupedColumn(col) 
                                        ? limitLineBreaks(String(!(russianColumnsNames) || russianColumnsNames[col] || col), 2)
                                        : limitLineBreaks(String(!(russianColumnsNames) || russianColumnsNames[col] || col))
                                    }
                                </span>
                                
                                {hoveredCol === idx && russianColumnsDescriptions?.[col] && (
                                    <Tooltip text={russianColumnsDescriptions[col]} />
                                )}
                            </div>
                            <span
                                className="text-sm cursor-pointer rounded-xl opacity-0 group-hover:opacity-100 transition-opacity absolute bottom-0 right-0 shadow-sm p-1 z-10"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    if (isDragging) return;
                                    onSort(col);
                                }}
                            >
                                    {getSortIcon(col)}
                                </span>
                        </th>
                    );
                }).filter(Boolean)
            ) : (
                visibleColumns.map((col, idx) => (
                    <th
                        key={idx}
                        onMouseEnter={() => handleColumnMouseEnter(idx)}
                        onMouseDown={(e) => handleColumnMouseDown(idx, e)}
                        onClick={(e) => handleColumnClick(idx, e)}
                        onDoubleClick={(e) => handleColumnClick(idx, e)}
                        className={`relative p-1 whitespace-nowrap group min-w-[40px] max-w-[80px] min-h-[40px] ${
                            isBlockBoundary && isBlockBoundary(col)
                                ? 'border-r-1 border-black'
                                : 'border-r border-gray-200'
                        } ${
                            selectedColumns.has(col)
                                ? "border-2 border-yellow-500 text-yellow-700"
                                : isSelected(-2, idx)
                                    ? "ring-2 ring-blue-500 bg-blue-200 text-blue-800 font-bold"
                                    : getColumnColor(col)
                        }`}
                    >
                        <div 
                            className="cursor-pointer flex flex-col justify-center items-center break-words whitespace-pre-line text-center relative min-w-[40px] max-w-[80px] w-full min-h-[40px] py-1"
                        >
                            <span 
                                className="break-words line-clamp-3 w-fit"
                                onMouseEnter={() => setHoveredCol(idx)}
                                onMouseLeave={() => setHoveredCol(null)}
                            >
                                {limitLineBreaks(String(!(russianColumnsNames) || russianColumnsNames[col] || col))}
                            </span>
                            
                            {hoveredCol === idx && russianColumnsDescriptions?.[col] && (
                                <Tooltip text={russianColumnsDescriptions[col]} />
                            )}
                        </div>
                        <span
                            className="text-sm cursor-pointer rounded-xl opacity-0 group-hover:opacity-100 transition-opacity absolute bottom-0 right-0 shadow-sm p-1 z-10"
                            onClick={(e) => {
                                e.stopPropagation();
                                if (isDragging) return;
                                onSort(col);
                            }}
                        >
                                {getSortIcon(col)}
                            </span>
                    </th>
                ))
            )}
        </tr>
        </thead>
    );
}
