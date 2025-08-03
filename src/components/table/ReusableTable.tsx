'use client';

import React, {useEffect, useState, useMemo} from 'react';
import Modal from "@/shared/ui/modal/Modal";
import Button from "@/shared/ui/button/Button";
import { TableHeader } from "@/components/table/TableHeader";
import { TableBody } from "@/components/table/TableBody";
import {russianColumnsNames} from "@/components/table/configs/russianColumnsNames";
import {summableColumns} from "@/components/table/configs/summableColumns";
import {columnColors} from "@/components/table/configs/columnColors";
import {isIsoDate} from "@/consts/isIsoDate";
import {ReusableTableProps, Row, SortDirection} from "@/components/table/types/types";
import {getSelectOptions} from "@/components/table/utils/getSelectOptions";
import {useToast} from "@/hooks/ToastContext";
import {useTableData} from "@/components/table/hooks/useTableData";
import {useTableSelection} from "@/components/table/hooks/useTableSelection";
import {useTableEditing} from "@/components/table/hooks/useTableEditing";
import Spinner from "@/shared/ui/spinner/Spinner";
import { FooterTableControlPanel } from './FooterTableControlPanel';

export function ReusableTable({
                                  data,
                                  columns,
                                  currentPage,
                                  setCurrentPage,
                                  selectedProduct = 'all',
                                  dateRange = {from: '', to: ''},
                                  toggleColumns = [],
                                  onCellEdit,
                                  editMode = false,
                                  selectedItems = [],
                                  setSelectedItems = () => {},
                                  editableColumns = [],
                                  allowedFieldsForEdit = [],
                                  hiddenColumns = new Set(),
                                  setHiddenColumns = () => {},
                                  isTableLoading = false,
                                  hasNetworkError = false,
                                  hasRateLimitError = false,
                                  onRetry = () => {},
                              }: ReusableTableProps) {
    const { showToast } = useToast();
    const [tableData, setTableData] = useState<Row[]>(data);
    const [hoveredCol, setHoveredCol] = useState<number | null>(null);
    const [sortConfig, setSortConfig] = useState<{ key: string; direction: SortDirection }>({
        key: '',
        direction: null,
    });
    const [selectedColumns] = useState<Set<string>>(new Set());
    const [hiddenRows] = useState<Set<number>>(new Set());
    const [lastAddedRowIdx, setLastAddedRowIdx] = useState<number | null>(null);
    const [openSelect, setOpenSelect] = useState<{ row: number; col: number } | null>(null);
    const [selectValue, setSelectValue] = useState<string>('');
    const [isFilterPopupOpen, setIsFilterPopupOpen] = useState<boolean>(false);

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
    const visibleColumns = useMemo(() => columns.filter(col => !hiddenColumns.has(col)), [columns, hiddenColumns]);

    const {
        sortedData,
        currentData,
        totals,
        totalPages,
        startIndex,
        endIndex,
    } = useTableData({
        data: tableData,
        columns,
        currentPage,
        itemsPerPage,
        selectedProduct,
        dateRange,
        hiddenRows,
        sortConfig,
    });

    const handleSort = (key: string) => {
        let direction: SortDirection = 'asc';
        if (sortConfig.key === key) {
            direction = sortConfig.direction === 'asc' ? 'desc' : sortConfig.direction === 'desc' ? null : 'asc';
        }
        setSortConfig({key, direction});
    };

    const {
        selectionStart,
        selectionEnd,
        isDragging,
        setIsDragging,
        setInitialSelection,
        setSelectionStart,
        setSelectionEnd,
        isSelected,
        handleCellClick: selectionHandleCellClick,
        handleRowNumberClick,
        handleRowNumberMouseDown,
        handleRowNumberMouseEnter,
        handleColumnClick,
        handleColumnMouseDown,
        handleColumnMouseEnter,
    } = useTableSelection({
        columnsLength: columns.length,
        rowsLength: currentData.length,
    });

    const {
        editingCell,
        editValue,
        isEditing,
        setEditValue,
        startEditing,
        finishEditing,
        saveEdit,
        cancelEdit,
    } = useTableEditing({
        onCellEdit,
        visibleColumns,
        currentData,
        isIsoDate,
    });

    const handleCellClick = (rowIdx: number, colIdx: number, e: React.MouseEvent) => {
        if (isDragging) return;
        e.stopPropagation();

        const column = visibleColumns[colIdx];
        if (editMode && editableColumns.includes(column)) {
            if (isSelectColumn(column)) {
                handleSelectCellClick(rowIdx, colIdx, e);
                return;
            }
            if (rowIdx >= 0) {
                startEditing(rowIdx, colIdx);
                return;
            }
        }
        selectionHandleCellClick(rowIdx, colIdx, e);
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
                finishEditing();
            }
        };

        const handleKeyDown = (e: KeyboardEvent) => {
            if (isEditing && editingCell) {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    saveEdit();
                } else if (e.key === 'Escape') {
                    e.preventDefault();
                    cancelEdit();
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

        const handleSelectStart = (e: Event) => {
            const target = e.target as HTMLElement;
            if (target.closest('table')) {
                e.preventDefault();
            }
        };

        window.addEventListener('mouseup', handleMouseUp);
        window.addEventListener('keydown', handleKeyDown);
        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('selectstart', handleSelectStart);
        return () => {
            window.removeEventListener('mouseup', handleMouseUp);
            window.removeEventListener('keydown', handleKeyDown);
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('selectstart', handleSelectStart);
        };
    }, [selectionStart, selectionEnd, currentData, columns, totals, editingCell, editValue, visibleColumns, isEditing]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                cancelEdit();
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

    const handleSelectRow = (row: Row, checked: boolean) => {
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
        // if (!editMode) return '';

        if (allowedFieldsForEdit.includes(column)) {
            return 'bg-white';
        }
        return 'bg-gray-100';
    };

    const getColumnColor = (column: string): string => {
        if (editMode) {
            return '';
        }
        return columnColors[column] || '';
    };

    const isRowEmpty = (row: Row) => visibleColumns.every(col => !row[col]);

    const handleAddRow = () => {
        if (
            lastAddedRowIdx !== null &&
            tableData[lastAddedRowIdx] &&
            isRowEmpty(tableData[lastAddedRowIdx])
        ) {
            showToast('Сначала заполните или удалите текущую пустую строку.', 'warning');
            return;
        }
        setTableData(prev => {
            const newRow: Row = {};
            visibleColumns.forEach(col => {
                newRow[col] = '';
            });
            const newData = [...prev, newRow];
            setSelectionStart({ row: newData.length - 1, col: 0 });
            setSelectionEnd({ row: newData.length - 1, col: visibleColumns.length - 1 });
            setLastAddedRowIdx(newData.length - 1);
            return newData;
        });
        showToast('При добавлении товара обязательно заполните все поля, отмеченные красным цветом.', 'info');
    };

    const handleAddRowAfter = (rowIdx: number) => {
        if (
            lastAddedRowIdx !== null &&
            tableData[lastAddedRowIdx] &&
            isRowEmpty(tableData[lastAddedRowIdx])
        ) {
            showToast('Сначала заполните или удалите текущую пустую строку.', 'warning');
            return;
        }
        setTableData(prev => {
            const newRow: Row = {};
            visibleColumns.forEach(col => {
                newRow[col] = '';
            });
            const newData = [...prev.slice(0, rowIdx + 1), newRow, ...prev.slice(rowIdx + 1)];
            setSelectionStart({ row: rowIdx + 1, col: 0 });
            setSelectionEnd({ row: rowIdx + 1, col: visibleColumns.length - 1 });
            setLastAddedRowIdx(rowIdx + 1);
            return newData;
        });
        showToast('При добавлении товара обязательно заполните все поля, отмеченные красным цветом.', 'info');
    };

    const handleCancelAddRow = () => {
        if (lastAddedRowIdx !== null) {
            setTableData(prev => prev.filter((_, idx) => idx !== lastAddedRowIdx));
            setLastAddedRowIdx(null);
            showToast('Добавление отменено.', 'info');
        }
    };

    const handleCellDateChange = (rowIdx: number, column: string, value: string) => {
        if (onCellEdit) {
            onCellEdit(rowIdx, column, value);
        }
    };
  
    function getSelectedCellsSum() {
        let sum = 0;
        let count = 0;
        for (let rowIdx = 0; rowIdx < currentData.length; rowIdx++) {
            for (let colIdx = 0; colIdx < visibleColumns.length; colIdx++) {
                if (isSelected(rowIdx, colIdx)) {
                    const value = currentData[rowIdx][visibleColumns[colIdx]];
                    if (typeof value === 'number') {
                        sum += value;
                        count++;
                    } else if (!isNaN(Number(value)) && value !== null && value !== "") {
                        sum += Number(value);
                        count++;
                    }
                }
            }
        }
        return { sum, count, average: count > 0 ? sum / count : 0 };
    }

    return (
        <div className="mt-52">
            {isTableLoading ? (
                <div className="flex justify-center items-center min-h-[200px]">
                    <Spinner size="8" color="blue-500"/>
                </div>
            ) : hasNetworkError ? (
                <div className="flex flex-col justify-center items-center min-h-[200px] gap-4">
                    <p className="text-gray-600">Ошибка подключения к серверу</p>
                    <Button
                        onClick={onRetry}
                        variant="outline"
                    >
                        Повторить
                    </Button>
                </div>
            ) : hasRateLimitError ? (
                <div className="flex flex-col justify-center items-center min-h-[200px] gap-4">
                    <p className="text-gray-600">Слишком много запросов. Повторите через 15 минут...</p>
                    <Spinner size="8" color="blue-500"/>
                </div>
            ) : data.length > 0 ? (
                <>
                    <div className="rounded-lg shadow-3xl bg-white mb-52">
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
                            <TableHeader
                                columns={columns}
                                visibleColumns={visibleColumns}
                                editMode={editMode}
                                isAllSelected={isAllSelected}
                                isPartiallySelected={isPartiallySelected}
                                onSelectAll={handleSelectAll}
                                onSort={handleSort}
                                sortConfig={sortConfig}
                                selectedColumns={selectedColumns}
                                isSelected={isSelected}
                                getColumnColor={getColumnColor}
                                hoveredCol={hoveredCol}
                                setHoveredCol={setHoveredCol}
                                handleColumnClick={handleColumnClick}
                                handleColumnMouseDown={handleColumnMouseDown}
                                handleColumnMouseEnter={handleColumnMouseEnter}
                                handleRowNumberClick={handleRowNumberClick}
                                isDragging={isDragging}
                                setIsDragging={setIsDragging}
                                setInitialSelection={setInitialSelection}
                                setSelectionStart={setSelectionStart}
                                setSelectionEnd={setSelectionEnd}
                                toggleColumns={toggleColumns}
                                hiddenColumns={hiddenColumns}
                                toggleColumnVisibility={toggleColumnVisibility}
                                totals={totals}
                                lastAddedRowIdx={lastAddedRowIdx}
                                handleCancelAddRow={handleCancelAddRow}
                            />
                            <TableBody
                                currentData={currentData}
                                startIndex={startIndex}
                                editMode={editMode}
                                selectedItems={selectedItems}
                                handleSelectRow={handleSelectRow}
                                isSelected={isSelected}
                                handleRowNumberMouseDown={handleRowNumberMouseDown}
                                handleRowNumberMouseEnter={handleRowNumberMouseEnter}
                                handleRowNumberClick={handleRowNumberClick}
                                isDragging={isDragging}
                                setIsDragging={setIsDragging}
                                setSelectionStart={setSelectionStart}
                                setSelectionEnd={setSelectionEnd}
                                handleCellClick={handleCellClick}
                                visibleColumns={visibleColumns}
                                getColumnBackgroundColor={getColumnBackgroundColor}
                                editingCell={editingCell}
                                editValue={editValue}
                                openSelect={openSelect}
                                selectValue={selectValue}
                                handleSelectChange={handleSelectChange}
                                getSelectOptions={getSelectOptions}
                                isSelectColumn={isSelectColumn}
                                isIsoDate={isIsoDate}
                                handleAddRow={handleAddRow}
                                handleAddRowAfter={handleAddRowAfter}
                                onCellDateChange={handleCellDateChange}
                            />
                        </table>
                    </div>
                    <FooterTableControlPanel
                        getSelectedCellsSum={getSelectedCellsSum}
                        currentPage={currentPage}
                        setCurrentPage={setCurrentPage}
                        totalPages={totalPages}
                        startIndex={startIndex}
                        endIndex={endIndex}
                        sortedDataLength={sortedData.length}
                    />
                </>
            ) : (
                <div className="flex flex-col items-center justify-center min-h-[200px] text-gray-400 text-sm">
                    Нет данных
                </div>
            )}
        </div>
    )
}
