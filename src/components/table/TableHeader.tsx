import React from "react";
import {ChevronDown, ChevronsUpDown, ChevronUp, X} from "lucide-react";
import {TableHeaderProps} from "@/components/table/types/types";
import {Tooltip} from "@/shared/ui/tooltip/Tooltip";
import { useEffect } from "react";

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
                                total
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

    // Функция для ограничения переносов строк до максимум 3 строк без точек
    const limitLineBreaks = (text: string, maxLines: number = 3) => {
        if (!text) return text;
        
        const lines = text.split('\n');
        if (lines.length <= maxLines) return text;
        
        // Оставляем только первые maxLines строк без точек
        return lines.slice(0, maxLines).join('\n');
    };

    // Функция для расчета оптимальной ширины колонки
    const getOptimalColumnWidth = (text: string) => {
        if (!text) return 60; // уменьшенная минимальная ширина
        
        const lines = text.split('\n');
        const maxLineLength = Math.max(...lines.map(line => line.length));
        
        // Отладочная информация
        console.log(`Column: "${text}", maxLineLength: ${maxLineLength}`);
        
        // Если текст очень короткий - минимальная ширина
        if (maxLineLength <= 3) {
            console.log(`Returning 50px for "${text}"`);
            return 50;
        }
        
        // Если текст короткий - минимальная ширина
        if (maxLineLength <= 6) {
            console.log(`Returning 70px for "${text}"`);
            return 70;
        }
        
        // Если текст средний - средняя ширина
        if (maxLineLength <= 10) {
            console.log(`Returning 85px for "${text}"`);
            return 85;
        }
        
        // Если текст средний-длинный - средняя ширина
        if (maxLineLength <= 15) {
            console.log(`Returning 100px for "${text}"`);
            return 100;
        }
        
        // Если текст длинный - ограниченная ширина для 3 переносов
        const charWidth = 6; // уменьшенная ширина символа
        const padding = 30; // увеличенные отступы для иконки сортировки
        const calculatedWidth = Math.min(maxLineLength * charWidth + padding, 150);
        
        console.log(`Calculated width: ${calculatedWidth}px for "${text}"`);
        return Math.max(70, calculatedWidth);
    };

    // Отладочная информация
    useEffect(() => {
        visibleColumns.forEach((col, idx) => {
            const text = String(!(russianColumnsNames) || russianColumnsNames[col] || col);
            const width = getOptimalColumnWidth(text);
            console.log(`Column ${idx}: "${text}" -> width: ${width}px`);
        });
    }, [visibleColumns, russianColumnsNames]);

    return (
        <thead className="text-gray-800 bg-white sticky top-0 z-10 border border-black">
        {total && !editMode && <tr className="select-none font-semibold border-b border-black">
            <td
                className={`px-3 py-2 whitespace-nowrap bg-gray-50 cursor-pointer select-none border-r border-black`}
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
                    className={`px-3 py-2 whitespace-nowrap cursor-pointer border-r border-black`}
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
        <tr className="select-none shadow-[inset_0_-1px_0_#d1d5db] border-b border-black">
            {editMode && (
                <th className="w-[20px] px-3 py-2 bg-gray-50 border-r border-black">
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
            <th
                className={`relative w-[20px] px-3 py-2 whitespace-nowrap bg-gray-50 cursor-pointer select-none border-r border-black ${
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
                    className={`relative p-1 whitespace-nowrap group border-r border-black ${
                        selectedColumns.has(col)
                            ? "border-2 border-yellow-500 text-yellow-700"
                            : isSelected(-2, idx)
                                ? "ring-2 ring-blue-500 bg-blue-200 text-blue-800 font-bold"
                                : getColumnColor(col)
                    }`}
                >
                    <div 
                        className="cursor-pointer flex flex-col justify-center items-center break-words whitespace-pre-line text-center relative"
                        style={{ 
                            width: `${getOptimalColumnWidth(String(!(russianColumnsNames) || russianColumnsNames[col] || col))}px !important`,
                            minWidth: `${getOptimalColumnWidth(String(!(russianColumnsNames) || russianColumnsNames[col] || col))}px !important`,
                            maxWidth: `${getOptimalColumnWidth(String(!(russianColumnsNames) || russianColumnsNames[col] || col))}px !important`,
                            minHeight: '50px',
                            paddingTop: '8px',
                            paddingBottom: '8px'
                        }}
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
                        className="text-sm cursor-pointer rounded-xl opacity-0 group-hover:opacity-100 transition-opacity absolute top-5 right-0 bg-white shadow-sm border border-gray-200 p-1 z-10"
                        onClick={(e) => {
                            e.stopPropagation();
                            if (isDragging) return;
                            onSort(col);
                        }}
                    >
                            {getSortIcon(col)}
                        </span>
                </th>
            ))}
        </tr>
        </thead>
    );
}
