'use client';

import React, {useEffect, useState, useMemo} from 'react';
import Modal from "@/shared/ui/modal/Modal";
import Button from "@/shared/ui/button/Button";
import { TableHeader } from "@/components/table/TableHeader";
import { TableBody } from "@/components/table/TableBody";
import {isIsoDate} from "@/consts/isIsoDate";
import {ReusableTableProps, Row, SortDirection, LocalChange} from "@/components/table/types/types";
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
                                  allowedFieldsForEdit = [],
                                  hiddenColumns = new Set(),
                                  setHiddenColumns = () => {},
                                  isTableLoading = false,
                                  hasNetworkError = false,
                                  hasRateLimitError = false,
                                  onRetry = () => {},
                                  getConditionalCellColor,
                                  canEditCell,
                                  onLocalChangesChange,
                                  columnColors,
                                  russianColumnsNames,
                                  russianColumnsDescriptions,
                                  summableColumns,
                                  editableColumns,
                                  totalCount,
                                  totalPages,
                                  total = false,
                                  columnGroups,
                                  isBlockBoundary,
                              }: ReusableTableProps) {
    const { showToast } = useToast();
    const [tableData, setTableData] = useState<Row[]>(data);
    const [hoveredCol, setHoveredCol] = useState<number | null>(null);
    const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>(null);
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
    const [localChanges, setLocalChanges] = useState<LocalChange[]>([]);

    const itemsPerPage = 100;

    useEffect(() => {
        setTableData(data || []);
    }, [data]);

    useEffect(() => {
        if (onLocalChangesChange && localChanges.length > 0) {
            onLocalChangesChange(localChanges);
        }
    }, [localChanges, onLocalChangesChange]);

    //TODO move to a separate config
    const NUMERIC_FIELDS = [
        'count',
        'priceWithSpp', 
        'promosCosts',
        'spp',
        'priceWithoutSpp',
        'sum',
        'promoTotalCost',
        'sebesRub',
        'markirovkaRub',
        'tax',
        'vatPerc',
        'additionalCosts',
        'priemkaBaseL',
        'drr',
        'discountedPrice',
        'volume',
        'percMp',
        'turnover',
        'deliveryMpWithBuyoutRub',
        'hranenieRub',
        'buyoutPercent',
        'Кол-во',
        'Цена с СПП за 1 шт',
        'Затраты',
        'СПП',
        'Цена без СПП за шт',
        'Итого сумма',
        'Итого затраты'
    ];

    //TODO move to a separate config
    const BOOLEAN_FIELDS = [
        'review',
        'cashback',
        'isReturned',
        'Отзыв',
        'Выплачен кешбэк',
        'Возврат'
    ];

    const validateNumericField = (column: string, value: string | number | boolean): { isValid: boolean; errorMessage?: string } => {
        if (!NUMERIC_FIELDS.includes(column)) {
            return { isValid: true };
        }

        if (value === '' || value === null || value === undefined) {
            return { isValid: true };
        }

        const numValue = typeof value === 'number' ? value : parseFloat(String(value));
        if (isNaN(numValue)) {
            return { 
                isValid: false, 
                errorMessage: `Поле "${column}" должно содержать только числа` 
            };
        }

        if (numValue < 0) {
            return { 
                isValid: false, 
                errorMessage: `Поле "${column}" не может быть отрицательным` 
            };
        }

        return { isValid: true };
    };

    const validateBooleanField = (column: string, value: string | number | boolean): { isValid: boolean; errorMessage?: string } => {
        if (!BOOLEAN_FIELDS.includes(column)) {
            return { isValid: true };
        }

        if (value === '' || value === null || value === undefined) {
            return { isValid: true };
        }

        if (value !== 'Да' && value !== 'Нет') {
            return { 
                isValid: false, 
                errorMessage: `Поле "${column}" может быть только "Да" или "Нет"` 
            };
        }

        return { isValid: true };
    };

    const handleLocalCellEdit = (rowIdx: number, column: string, value: string | number | boolean) => {
        const row = tableData[rowIdx];
        if (!row || !row.id) return;

        const rowId = row.id as string;

        const numericValidation = validateNumericField(column, value);
        if (!numericValidation.isValid) {
            return;
        }

        const booleanValidation = validateBooleanField(column, value);
        if (!booleanValidation.isValid) {
            return;
        }

        setTableData(prev => prev.map((item, idx) => 
            idx === rowIdx ? { ...item, [column]: value as string | number | null } : item
        ));

        setLocalChanges(prev => {
            const existingChangeIndex = prev.findIndex(change => change.id === rowId);
            
            if (existingChangeIndex >= 0) {
                const updatedChanges = [...prev];
                updatedChanges[existingChangeIndex] = {
                    ...updatedChanges[existingChangeIndex],
                    [column]: value
                };
                return updatedChanges;
            } else {
                const newChange = { id: rowId, [column]: value };
                return [...prev, newChange];
            }
        });
    };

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
        } else {
            handleLocalCellEdit(row, column, value);
        }

        setOpenSelect(null);
        setSelectValue('');
    };

    const visibleColumns = useMemo(() => columns.filter(col => !hiddenColumns.has(col)), [columns, hiddenColumns]);

    const {
        currentData,
        totals,
        startIndex,
    } = useTableData({
        data: tableData,
        columns,
        currentPage,
        itemsPerPage,
        selectedProduct,
        dateRange,
        hiddenRows,
        sortConfig,
        summableColumns
    });

    const handleSort = (key: string) => {
        let direction: SortDirection;

        if (sortConfig.key === key) {
            direction = sortConfig.direction === 'asc' ? 'desc' : sortConfig.direction === 'desc' ? null : 'asc';
        } else {
            direction = 'asc';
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
        validationError,
        setEditValue,
        startEditing,
        finishEditing,
        saveEdit,
        cancelEdit,
    } = useTableEditing({
        onCellEdit: onCellEdit || handleLocalCellEdit,
        visibleColumns,
        currentData,
        isIsoDate,
    });

    const handleCellClick = (rowIdx: number, colIdx: number, e: React.MouseEvent) => {
        if (isDragging) return;
        e.stopPropagation();

        setSelectedCell({ row: rowIdx, col: colIdx });

        const column = visibleColumns[colIdx];
        const row = currentData[rowIdx];

        if (editMode && isEditing && editingCell) {
            if (editingCell.row !== rowIdx || editingCell.col !== colIdx) {
                saveEdit();
            }
        }
        
        if (editMode && (canEditCell ? canEditCell(column, row) : true)) {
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
                if (isEditing && editingCell) {
                    saveEdit();
                } else {
                    finishEditing();
                }
            }
        };

        const handleKeyDown = (e: KeyboardEvent) => {
            if (isEditing && editingCell) {
                if (e.key === 'Escape') {
                    e.preventDefault();
                    cancelEdit();
                } else if (e.key === 'Backspace') {
                    e.preventDefault();
                    const newValue = editValue.slice(0, -1);
                    setEditValue(newValue);
                } else if (e.key.length === 1) {
                    e.preventDefault();
                    const newValue = editValue + e.key;
                    setEditValue(newValue);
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
                        if (russianColumnsNames) {
                            headerCells.push(russianColumnsNames[columns[c]] || columns[c]);
                        }
                    }
                    rows.push(headerCells.join('\t'));
                }

                if (rowStart <= -1 && rowEnd >= -1) {
                    const totalCells = [];
                    for (let c = colStart; c <= colEnd; c++) {
                        const col = columns[c];
                        const value = summableColumns?.includes(col)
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
            if (target && typeof target.closest === 'function' && target.closest('table')) {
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
        // if (editMode) {
        //     return '';
        // }
        return columnColors?.[column] || '';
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

    useEffect(() => {
        if (!editMode && localChanges.length > 0) {
            setLocalChanges([]);
            setTableData(data);
        }
    }, [editMode, data, localChanges.length]);

    useEffect(() => {
        setTableData(data);
        if (!editMode) {
            setLocalChanges([]);
        }
    }, [data, editMode]);

    const handleCellDateChange = (rowIdx: number, column: string, value: string) => {
        if (onCellEdit) {
            onCellEdit(rowIdx, column, value);
        } else {
            handleLocalCellEdit(rowIdx, column, value);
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
        <div className="m-6 w-[1000px] h-[1000px] border border-gray-300 rounded-lg overflow-auto">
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
            ) : currentData.length > 0 ? (
                <div className="bg-white p-4 rounded-lg shadow-lg border border-gray-100 mb-20 transition-opacity duration-200">
                    <div className="overflow-auto">
                        <Modal
                            isOpen={isFilterPopupOpen}
                            onClose={() => setIsFilterPopupOpen(false)}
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
                                                    onChange={() => handleColumnToggle(column)}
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
                        <table className="min-w-[2000px] text-sm text-left select-none" style={{ width: 'max-content' }}>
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
                                summableColumns={summableColumns}
                                russianColumnsNames={russianColumnsNames}
                                russianColumnsDescriptions={russianColumnsDescriptions}
                                total={total}
                                columnGroups={columnGroups}
                                isBlockBoundary={isBlockBoundary}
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
                                getConditionalCellColor={getConditionalCellColor ? (col, row) => getConditionalCellColor(col, row, currentData) : undefined}
                                canEditCell={canEditCell}
                                editingCell={editingCell}
                                editValue={editValue}
                                validationError={validationError}
                                openSelect={openSelect}
                                selectValue={selectValue}
                                handleSelectChange={handleSelectChange}
                                getSelectOptions={getSelectOptions}
                                isSelectColumn={isSelectColumn}
                                isIsoDate={isIsoDate}
                                handleAddRow={handleAddRow}
                                handleAddRowAfter={handleAddRowAfter}
                                onCellDateChange={handleCellDateChange}
                                onLocalCellEdit={handleLocalCellEdit}
                                editableColumns={editableColumns}
                                isBlockBoundary={isBlockBoundary}
                                selectedCell={selectedCell}
                            />
                        </table>
                    </div>
                    <FooterTableControlPanel
                        getSelectedCellsSum={getSelectedCellsSum}
                        currentPage={currentPage}
                        setCurrentPage={setCurrentPage}
                        totalPages={totalPages || (totalCount ? Math.ceil(totalCount / itemsPerPage) : 1)}
                        startIndex={currentData.length}
                        endIndex={totalCount || 0}
                        sortedDataLength={totalCount || 0}
                    />
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center min-h-[200px] text-gray-400 text-sm">
                    Нет данных
                </div>
            )}
        </div>
    )
}