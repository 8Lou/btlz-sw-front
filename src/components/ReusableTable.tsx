'use client';

import React, {useEffect, useState} from 'react';
import {summableColumns} from "@/consts/summableColumns";
import {russianColumnsNames} from "@/consts/russianColumnsNames";
import {russianColumnsDescriptions} from "@/consts/russianColumnsDescriptions";
import {getCellColor} from "@/utils/getCellColor";
import {ChevronDown, ChevronsUpDown, ChevronUp, Info, Plus, Minus} from "lucide-react";
import {columnColors} from "@/consts/columnColors";
import {Tooltip} from "@/shared/ui/tooltip/Tooltip";
import Modal from "@/shared/ui/modal/Modal";
import Button from "@/shared/ui/button/Button";
import {editableColumns} from "@/consts/editableColumns";

type RowData = Record<string, string | number | null>;
type SortDirection = 'asc' | 'desc' | null;

interface ReusableTableProps {
    data: RowData[];
    columns: string[];
    currentPage: number;
    setCurrentPage: (page: (prev: number) => number) => void;
    selectedProduct?: string;
    dateRange?: { from: string; to: string };
    toggleColumns?: {
        column: string;
        hideColumns?: string[];
    }[];
    onCellEdit?: (rowIndex: number, column: string, value: number | string) => void;
    isFilterPopupOpen?: boolean;
    setIsFilterPopupOpen?: (open: boolean) => void;
    editMode?: boolean;
    selectedItems?: RowData[];
    setSelectedItems?: (items: RowData[]) => void;
}

function isIsoDate(val: unknown): boolean {
    return typeof val === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/.test(val);
}

// Столбцы, которые скрыты по умолчанию от пользователя
const hiddenColumnsByDefault = [
    'workspaceSlug',
    'sid',
    'createdAt',
    'updatedAt',
];

export function ReusableTable({
                                  data,
                                  columns,
                                  currentPage,
                                  setCurrentPage,
                                  selectedProduct = 'all',
                                  dateRange = {from: '', to: ''},
                                  toggleColumns = [],
                                  onCellEdit,
                                  isFilterPopupOpen = false,
                                  setIsFilterPopupOpen = () => {
                                  },
                                  editMode = false,
                                  selectedItems = [],
                                  setSelectedItems = () => {
                                  }
                              }: ReusableTableProps) {
    const [tableData, setTableData] = useState<RowData[]>(data);
    const [hoveredCol, setHoveredCol] = useState<number | null>(null);
    const [selectionStart, setSelectionStart] = useState<{ row: number; col: number } | null>(null);
    const [selectionEnd, setSelectionEnd] = useState<{ row: number; col: number } | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [, setIsShiftPressed] = useState(false);
    const [sortConfig, setSortConfig] = useState<{ key: string; direction: SortDirection }>({
        key: '',
        direction: null,
    });
    const [initialSelection, setInitialSelection] = useState<{ row: number; col: number } | null>(null);
    const [selectedColumns] = useState<Set<string>>(new Set());
    const [hiddenColumns, setHiddenColumns] = useState<Set<string>>(new Set(hiddenColumnsByDefault));
    const [hiddenRows] = useState<Set<number>>(new Set());
    const [editingCell, setEditingCell] = useState<{ row: number; col: number } | null>(null);
    const [editValue, setEditValue] = useState<string>('');
    const [isEditing, setIsEditing] = useState(false);
    const [openSelect, setOpenSelect] = useState<{ row: number; col: number } | null>(null);
    const [selectValue, setSelectValue] = useState<string>('');

    useEffect(() => {
        setTableData(data);
    }, [data]);

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (openSelect && !(e.target as Element).closest('select')) {
                setOpenSelect(null);
                setSelectValue('');
            }
        };

        if (openSelect) {
            document.addEventListener('click', handleClickOutside);
            return () => document.removeEventListener('click', handleClickOutside);
        }
    }, [openSelect]);

    const getSelectOptions = (column: string): string[] => {
        switch (column) {
            case 'taxType':
                return ['УСН', 'ОСН', 'Доход-расход'];
            default:
                return [];
        }
    };

    const isSelectColumn = (column: string): boolean => {
        return ['taxType'].includes(column);
    };

    const handleSelectCellClick = (rowIdx: number, colIdx: number, e: React.MouseEvent) => {
        if (isDragging) return;
        e.stopPropagation();

        const column = visibleColumns[colIdx];
        if (!isSelectColumn(column)) return;

        if (rowIdx >= 0) {
            setOpenSelect({ row: rowIdx, col: colIdx });
            const currentValue = currentData[rowIdx][column];
            setSelectValue(currentValue?.toString() || '');
            return;
        }
    };

    const handleSelectChange = (value: string) => {
        if (!openSelect) return;
        
        const { row, col } = openSelect;
        const column = visibleColumns[col];
        
        if (onCellEdit) {
            onCellEdit(row, column, value);
        }
        
        setOpenSelect(null);
        setSelectValue('');
    };

    const itemsPerPage = 31;
    const visibleColumns = columns.filter(col => !hiddenColumns.has(col));

    const filteredData = tableData.filter(row => {
        const matchesProduct = selectedProduct === 'all' || row.nm_id === Number(selectedProduct);
        const rowDate = new Date(row.date as string);
        const fromDate = dateRange.from ? new Date(dateRange.from) : null;
        const toDate = dateRange.to ? new Date(dateRange.to) : null;

        const matchesDate = (!fromDate || rowDate >= fromDate) &&
            (!toDate || rowDate <= toDate);

        return matchesProduct && matchesDate;
    }).filter((_, idx) => !hiddenRows.has(idx));

    const handleSort = (key: string) => {
        let direction: SortDirection = 'asc';
        if (sortConfig.key === key) {
            direction = sortConfig.direction === 'asc' ? 'desc' : sortConfig.direction === 'desc' ? null : 'asc';
        }
        setSortConfig({key, direction});
    };

    const getSortIcon = (column: string) => {
        if (sortConfig.key !== column) return <ChevronsUpDown size={15}/>;
        return sortConfig.direction === 'asc' ? <ChevronUp size={15}/> : sortConfig.direction === 'desc' ?
            <ChevronDown size={15}/> : <ChevronsUpDown size={15}/>;
    };

    const calculateTotals = (data: RowData[]) => {
        const totals: Record<string, number> = {};
        summableColumns.forEach(col => {
            totals[col] = data.reduce((sum, row) => {
                const value = row[col];
                return sum + (typeof value === 'number' ? value : 0);
            }, 0);
        });
        return totals;
    };

    const sortedData = [...filteredData].sort((a, b) => {
        if (!sortConfig.direction) return 0;
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];
        if (typeof aValue === 'number' && typeof bValue === 'number') {
            return sortConfig.direction === 'asc' ? aValue - bValue : bValue - aValue;
        }
        return String(aValue).localeCompare(String(bValue));
    });

    const totals = calculateTotals(filteredData);
    const totalPages = Math.ceil(sortedData.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const currentData = sortedData.slice(startIndex, endIndex);

    const handleCellClick = (rowIdx: number, colIdx: number, e: React.MouseEvent) => {
        if (isDragging) return;
        e.stopPropagation();

        const column = visibleColumns[colIdx];
        if (!editableColumns.includes(column)) return;

        if (isSelectColumn(column)) {
            handleSelectCellClick(rowIdx, colIdx, e);
            return;
        }

        if (rowIdx >= 0) {
            setEditingCell({row: rowIdx, col: colIdx});
            const currentValue = currentData[rowIdx][column];
            let valueToEdit = currentValue?.toString() || '';
            if (isIsoDate(valueToEdit)) {
                valueToEdit = valueToEdit.slice(0, 10);
            }
            setEditValue(valueToEdit);
            setIsEditing(true);
            return;
        }

        if (e.shiftKey && initialSelection) {
            if ((rowIdx >= 0 && initialSelection.row >= 0) ||
                (rowIdx === -1 && initialSelection.row === -1) ||
                (rowIdx === -2 && initialSelection.row === -2)) {
                const rowStart = Math.min(initialSelection.row, rowIdx);
                const rowEnd = Math.max(initialSelection.row, rowIdx);
                const colStart = Math.min(initialSelection.col, colIdx);
                const colEnd = Math.max(initialSelection.col, colIdx);

                setSelectionStart({row: rowStart, col: colStart});
                setSelectionEnd({row: rowEnd, col: colEnd});
            }
        } else {
            const point = {row: rowIdx, col: colIdx};
            setInitialSelection(point);
            setSelectionStart(point);
            setSelectionEnd(point);
        }
    };

    const handleRowDoubleClick = (rowIdx: number, e: React.MouseEvent) => {
        if (isDragging) return;
        e.stopPropagation();

        const point = {row: rowIdx, col: 0};
        setInitialSelection(point);
        setSelectionStart({row: rowIdx, col: 0});
        setSelectionEnd({row: rowIdx, col: columns.length - 1});
    };

    const handleRowNumberClick = (rowIdx: number, e: React.MouseEvent) => {
        if (isDragging) return;
        e.preventDefault();
        e.stopPropagation();

        const point = {row: rowIdx, col: 0};
        setInitialSelection(point);
        setSelectionStart({row: rowIdx, col: 0});
        setSelectionEnd({row: rowIdx, col: columns.length - 1});
    };

    const handleRowNumberMouseDown = (rowIdx: number, e: React.MouseEvent) => {
        if (e.button === 0) {
            e.preventDefault();
            setIsDragging(true);
            const point = {row: rowIdx, col: -1};
            setInitialSelection(point);
            setSelectionStart({row: rowIdx, col: 0});
            setSelectionEnd({row: rowIdx, col: columns.length - 1});
        }
    };

    const handleRowNumberMouseEnter = (rowIdx: number) => {
        if (isDragging && initialSelection) {
            const startRow = Math.min(initialSelection.row, rowIdx);
            const endRow = Math.max(initialSelection.row, rowIdx);

            setSelectionStart({row: startRow, col: 0});
            setSelectionEnd({row: endRow, col: columns.length - 1});
        }
    };

    const isSelected = (rowIdx: number, colIdx: number) => {
        if (!selectionStart || !selectionEnd) return false;

        const rowStart = Math.min(selectionStart.row, selectionEnd.row);
        const rowEnd = Math.max(selectionStart.row, selectionEnd.row);
        const colStart = Math.min(selectionStart.col, selectionEnd.col);
        const colEnd = Math.max(selectionStart.col, selectionEnd.col);

        if (colIdx === -1) {
            return rowIdx >= rowStart && rowIdx <= rowEnd;
        }

        return rowIdx >= rowStart && rowIdx <= rowEnd && colIdx >= colStart && colIdx <= colEnd;
    };

    const handleColumnClick = (colIdx: number, e: React.MouseEvent) => {
        if (isDragging) return;
        e.preventDefault();
        e.stopPropagation();

        const point = {row: 0, col: colIdx};
        setInitialSelection(point);
        setSelectionStart({row: -2, col: colIdx});
        setSelectionEnd({row: currentData.length - 1, col: colIdx});
    };

    const handleColumnMouseDown = (colIdx: number, e: React.MouseEvent) => {
        if (e.button === 0) {
            e.preventDefault();
            setIsDragging(true);
            const point = {row: 0, col: colIdx};
            setInitialSelection(point);
            setSelectionStart({row: -2, col: colIdx});
            setSelectionEnd({row: currentData.length - 1, col: colIdx});
        }
    };

    const handleColumnMouseEnter = (colIdx: number) => {
        if (isDragging && initialSelection) {
            const startCol = Math.min(initialSelection.col, colIdx);
            const endCol = Math.max(initialSelection.col, colIdx);

            setSelectionStart({row: -2, col: startCol});
            setSelectionEnd({row: currentData.length - 1, col: endCol});
        }
    };

    useEffect(() => {
        const handleMouseUp = () => {
            setIsDragging(false);
        };

        const handleClickOutside = (e: MouseEvent) => {
            const tableElement = document.querySelector('table');
            if (tableElement && !tableElement.contains(e.target as Node)) {
                setSelectionStart(null);
                setSelectionEnd(null);
                setInitialSelection(null);
                setEditingCell(null);
                setIsEditing(false);
            }
        };

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Shift') {
                setIsShiftPressed(true);
            }

            if (isEditing && editingCell) {
                const {row, col} = editingCell;
                const column = visibleColumns[col];

                if (e.key === 'Enter') {
                    e.preventDefault();
                    if (onCellEdit) {
                        const value = typeof currentData[row][column] === 'number'
                            ? Number(editValue)
                            : editValue;
                        onCellEdit(row, column, value);
                    }
                    setEditingCell(null);
                    setIsEditing(false);
                } else if (e.key === 'Escape') {
                    e.preventDefault();
                    setEditingCell(null);
                    setIsEditing(false);
                } else if (e.key === 'Backspace') {
                    e.preventDefault();
                    setEditValue(prev => prev.slice(0, -1));
                } else if (e.key.length === 1) {
                    e.preventDefault();
                    setEditValue(prev => prev + e.key);
                }
                return;
            }

            if ((e.ctrlKey || e.metaKey) && e.key === 'c' && selectionStart && selectionEnd) {
                e.preventDefault();
                const rowStart = Math.min(selectionStart.row, selectionEnd.row);
                const rowEnd = Math.max(selectionStart.row, selectionEnd.row);
                const colStart = Math.min(selectionStart.col, selectionEnd.col);
                const colEnd = Math.max(selectionStart.col, selectionEnd.col);

                const rows = [];

                if (rowStart <= -2 && rowEnd >= -2) {
                    const headerCells = [];
                    for (let c = colStart; c <= colEnd; c++) {
                        headerCells.push(russianColumnsNames[columns[c]] || columns[c]);
                    }
                    rows.push(headerCells.join('\t'));
                }

                if (rowStart <= -1 && rowEnd >= -1) {
                    const totalCells = [];
                    for (let c = colStart; c <= colEnd; c++) {
                        const col = columns[c];
                        const value = summableColumns.includes(col)
                            ? totals[col]?.toLocaleString('ru-RU', {maximumFractionDigits: 2})
                            : '';
                        totalCells.push(value);
                    }
                    rows.push(totalCells.join('\t'));
                }

                for (let r = Math.max(0, rowStart); r <= Math.min(currentData.length - 1, rowEnd); r++) {
                    const row = currentData[r];
                    const cells = [];
                    for (let c = colStart; c <= colEnd; c++) {
                        const val = row?.[columns[c]];
                        cells.push(val ?? '');
                    }
                    rows.push(cells.join('\t'));
                }

                const finalString = rows.join('\n');
                navigator.clipboard.writeText(finalString);
            }
        };

        const handleKeyUp = (e: KeyboardEvent) => {
            if (e.key === 'Shift') {
                setIsShiftPressed(false);
            }
        };

        const handleVisibilityChange = () => {
            if (document.hidden) {
                setIsShiftPressed(false);
            }
        };

        const handleSelectStart = (e: Event) => {
            const target = e.target as HTMLElement;
            if (target.closest('table')) {
                e.preventDefault();
            }
        };

        window.addEventListener('mouseup', handleMouseUp);
        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);
        document.addEventListener('visibilitychange', handleVisibilityChange);
        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('selectstart', handleSelectStart);
        return () => {
            window.removeEventListener('mouseup', handleMouseUp);
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
            document.removeEventListener('visibilitychange', handleVisibilityChange);
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('selectstart', handleSelectStart);
        };
    }, [selectionStart, selectionEnd, currentData, columns, totals, editingCell, editValue, visibleColumns, isEditing]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setEditingCell(null);
                setEditValue('');
                setIsEditing(false);
                setOpenSelect(null);
                setSelectValue('');
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, []);

    const toggleColumnVisibility = (column: string, hideColumns?: string[]) => {
        setHiddenColumns(prev => {
            const newHidden = new Set(prev);
            const columnsToToggle = hideColumns ? [...new Set([...hideColumns, column])] : [column];
            const allHidden = columnsToToggle.every(col => newHidden.has(col));

            if (allHidden) {
                columnsToToggle.forEach(col => newHidden.delete(col));
            } else {
                columnsToToggle.forEach(col => newHidden.add(col));
            }

            return newHidden;
        });
    };

    const handleColumnToggle = (column: string) => {
        setHiddenColumns(prev => {
            const newHidden = new Set(prev);
            if (newHidden.has(column)) {
                newHidden.delete(column);
            } else {
                newHidden.add(column);
            }
            return newHidden;
        });
    };

    const handleSelectRow = (row: RowData, checked: boolean) => {
        if (checked) {
            setSelectedItems([...selectedItems, row]);
        } else {
            setSelectedItems(selectedItems.filter(item => item !== row));
        }
    };

    const handleSelectAll = (checked: boolean) => {
        if (checked) {
            const newSelectedItems = [...selectedItems];
            currentData.forEach(row => {
                if (!selectedItems.includes(row)) {
                    newSelectedItems.push(row);
                }
            });
            setSelectedItems(newSelectedItems);
        } else {
            setSelectedItems(selectedItems.filter(item => !currentData.includes(item)));
        }
    };

    const isAllSelected = currentData.length > 0 && currentData.every(row => selectedItems.includes(row));
    const isPartiallySelected = currentData.some(row => selectedItems.includes(row)) && !isAllSelected;

    const getColumnBackgroundColor = (column: string): string => {
        if (!editMode) return '';
        
        // Обязательные поля
        const requiredFields = ['workspaceSlug', 'sid', 'date', 'nmId', 'sebesRub', 'taxType', 'tax', 'vatPerc'];
        if (requiredFields.includes(column)) {
            return 'bg-red-200';
        }
        
        // Менее обязательные поля
        const lessRequiredFields = ['markirovkaRub', 'additionalCosts'];
        if (lessRequiredFields.includes(column)) {
            return 'bg-yellow-200';
        }
        
        // Остальные поля
        const otherFields = ['volume', 'delivery_mp_with_buyout_rub', 'hranenie_rub', 'turnover', 'priemka_base_l', 'buyout_percent', 'discounted_price', 'spp', 'perc_mp', 'drr'];
        if (otherFields.includes(column)) {
            return 'bg-green-100';
        }
        
        return '';
    };

    const getColumnColor = (column: string): string => {
        if (editMode) {
            return '';
        }
        return columnColors[column] || '';
    };

    return (
        <>
            <div className="rounded-lg shadow-3xl bg-white">
                <Modal
                    isOpen={isFilterPopupOpen}
                    onClose={() => setIsFilterPopupOpen(false)}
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
                                            onChange={() => handleColumnToggle(column)}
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
                <table className="min-w-[1500px] w-full text-sm text-left shadow select-none">
                    <thead className="text-gray-800 bg-white sticky top-0 z-40">
                    {toggleColumns.length > 0 && (
                        <tr className="select-none shadow-[inset_0_-1px_0_#d1d5db]">
                            <th className="px-3 py-2 whitespace-nowrap bg-gray-50 "></th>
                            {columns.map((col, idx) => {
                                const toggleConfig = toggleColumns.find(tc => tc.column === col);
                                return (
                                    <th key={idx} className="px-3 py-2 whitespace-nowrap">
                                        {toggleConfig && (
                                            <Button
                                                onClick={() => toggleColumnVisibility(col, toggleConfig.hideColumns)}
                                                variant="outline"
                                                size="sm"
                                            >
                                                {(toggleConfig.hideColumns ? [...toggleConfig.hideColumns, col] : [col]).every(c => hiddenColumns.has(c)) ?
                                                    <Plus size={10}/> : <Minus size={10}/>}
                                            </Button>
                                        )}
                                    </th>
                                );
                            })}
                        </tr>
                    )}
                    <tr className="select-none shadow-[inset_0_-1px_0_#d1d5db]">
                        {editMode &&
                            <th className="px-3 py-2 bg-gray-50">
                                <div className="flex items-center gap-2">
                                    {editMode && (
                                        <input
                                            type="checkbox"
                                            checked={isAllSelected}
                                            ref={(input) => {
                                                if (input) {
                                                    input.indeterminate = isPartiallySelected;
                                                }
                                            }}
                                            onChange={(e) => handleSelectAll(e.target.checked)}
                                            className="rounded text-blue-600 focus:ring-blue-500"
                                        />
                                    )}
                                </div>
                            </th>}
                        <th
                            className={`relative px-3 py-2 whitespace-nowrap bg-gray-50 cursor-pointer select-none ${
                                isSelected(-2, -1) ? 'ring-blue-500 bg-blue-100 text-blue-700' : ''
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
                                className={`relative px-3 py-2 whitespace-nowrap ${getColumnBackgroundColor(col)} ${
                                    selectedColumns.has(col)
                                        ? 'border-2 border-yellow-500 text-yellow-700'
                                        : isSelected(-2, idx)
                                            ? 'ring-2 ring-blue-500 bg-blue-200 text-blue-800 font-bold'
                                            : getColumnColor(col)
                                }`}
                            >
                                <div className="min-w-[100px] flex justify-between items-center gap-1">
                                    <div className="relative">
                                        <Info
                                            size={15}
                                            className="cursor-help"
                                            onMouseEnter={() => setHoveredCol(idx)}
                                            onMouseLeave={() => setHoveredCol(null)}
                                        />
                                        {hoveredCol === idx && russianColumnsDescriptions[col] && (
                                            <Tooltip text={russianColumnsDescriptions[col]}/>
                                        )}
                                    </div>
                                    {russianColumnsNames[col] || col}
                                    <span
                                        className="text-xs hover:bg-blue-100 cursor-pointer rounded-xl p-2"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            if (isDragging) return;
                                            handleSort(col);
                                        }}
                                    >
                                        {getSortIcon(col)}
                                    </span>
                                </div>
                            </th>
                        ))}
                    </tr>
                    {!editMode && <tr className="select-none font-semibold shadow-[inset_0_-1px_0_#d1d5db]">
                        <td
                            className={`px-3 py-2 whitespace-nowrap bg-gray-50  cursor-pointer select-none ${
                                isSelected(-1, -1) ? 'ring-blue-500 bg-blue-100 text-blue-700' : ''
                            }`}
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
                                className={`px-3 py-2 whitespace-nowrap cursor-pointer ${getColumnBackgroundColor(col)} ${
                                    isSelected(-1, idx) ? 'ring-blue-500 bg-blue-100 text-blue-700' : ''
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
                    </thead>
                    <tbody>
                    {currentData.map((row, rowIdx) => (
                        <tr
                            key={rowIdx}
                            className="hover:bg-gray-50 border-b border-gray-100 cursor-pointer select-none bg-white"
                            onDoubleClick={(e) => handleRowDoubleClick(rowIdx, e)}
                        >
                            {editMode && (
                                <td className="px-3 py-2 bg-gray-50">
                                    <input
                                        type="checkbox"
                                        checked={selectedItems.includes(row)}
                                        onChange={e => handleSelectRow(row, e.target.checked)}
                                    />
                                </td>
                            )}
                            <td className={`px-3 py-2 whitespace-nowrap bg-gray-50 cursor-pointer select-none ${isSelected(rowIdx, -1) ? 'ring-blue-500 bg-blue-100 text-blue-700' : ''}`}
                                onMouseDown={(e) => handleRowNumberMouseDown(rowIdx, e)}
                                onMouseEnter={() => handleRowNumberMouseEnter(rowIdx)}
                                onClick={(e) => handleRowNumberClick(rowIdx, e)}
                            >
                                <div className="flex items-center gap-2">
                                    <span className="w-5">{startIndex + rowIdx + 1}</span>
                                </div>
                            </td>
                            {visibleColumns.map((col, colIdx) => (
                                <td
                                    key={colIdx}
                                    onMouseDown={(e) => {
                                        if (e.button === 0) {
                                            e.preventDefault();
                                            setIsDragging(true);
                                            setSelectionStart({row: rowIdx, col: colIdx});
                                            setSelectionEnd({row: rowIdx, col: colIdx});
                                        }
                                    }}
                                    onMouseEnter={() => {
                                        if (isDragging) {
                                            setSelectionEnd({row: rowIdx, col: colIdx});
                                        }
                                    }}
                                    onClick={(e) => handleCellClick(rowIdx, colIdx, e)}
                                    className={`select-none px-3 py-2 whitespace-nowrap ${getColumnBackgroundColor(col)} ${
                                        isSelected(rowIdx, colIdx)
                                            ? 'ring-blue-500 bg-blue-100 text-blue-700'
                                            : editingCell?.row === rowIdx && editingCell?.col === colIdx
                                            && getCellColor(visibleColumns[colIdx], row[visibleColumns[colIdx]])
                                    } ${editableColumns.includes(col) ? (isSelectColumn(col) ? 'cursor-pointer' : 'cursor-text') : ''}`}
                                >
                                    {editingCell?.row === rowIdx && editingCell?.col === colIdx && !isSelectColumn(col) ? (
                                        <div className="min-w-[100px] relative group">
                                            <span className="relative inline-block">
                                                {editValue || '-'}
                                                <span 
                                                    className="absolute -right-[2px] top-0 bottom-0 w-[2px] bg-blue-500"
                                                    style={{
                                                        animation: 'blink 1s step-end infinite',
                                                    }}
                                                />
                                            </span>
                                        </div>
                                    ) : openSelect?.row === rowIdx && openSelect?.col === colIdx ? (
                                        <div className="relative">
                                            <select
                                                value={selectValue}
                                                onChange={(e) => handleSelectChange(e.target.value)}
                                                onClick={(e) => e.stopPropagation()}
                                                onMouseDown={(e) => e.stopPropagation()}
                                                className="w-full p-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                autoFocus
                                            >
                                                <option value="">Выберите...</option>
                                                {getSelectOptions(col).map((option) => (
                                                    <option key={option} value={option}>
                                                        {option}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    ) : (
                                        typeof row[col] === 'number'
                                            ? Number(row[col]).toLocaleString('ru-RU', {
                                                minimumFractionDigits: 0,
                                                maximumFractionDigits: 2
                                            })
                                            : (isIsoDate(row[col])
                                                ? (row[col] as string).slice(0, 10)
                                                : row[col] ?? '-')
                                    )}
                                </td>
                            ))}
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
            <div className="flex items-center justify-between mt-4 ml-9 mb-24">
                <div className="flex gap-2 items-center">
                    <Button
                        variant="outline"
                        onClick={() => setCurrentPage((prev: number) => Math.max(prev - 1, 1))}
                        disabled={currentPage === 1}
                        className={currentPage === 1 ? "opacity-50 cursor-not-allowed" : ""}
                    >
                        Назад
                    </Button>
                    <span className="px-3 py-1">
                        Страница {currentPage} из {totalPages}
                    </span>
                    <Button
                        variant="outline"
                        onClick={() => setCurrentPage((prev: number) => Math.min(prev + 1, totalPages))}
                        disabled={currentPage === totalPages}
                        className={currentPage === totalPages ? "opacity-50 cursor-not-allowed" : ""}
                    >
                        Вперед
                    </Button>
                </div>
                <div className="text-sm text-gray-700">
                    Показано {startIndex + 1}-{Math.min(endIndex, sortedData.length)} из {sortedData.length} записей
                </div>
            </div>
        </>
    )
}
