'use client';

import {useEffect, useState} from 'react';
import {summableColumns} from "@/consts/summableColumns";
import {russianColumnsNames} from "@/consts/russianColumnsNames";
import {russianColumnsDescriptions} from "@/consts/russianColumnsDescriptions";
import {getCellColor} from "@/utils/getCellColor";
import {ChevronDown, ChevronsUpDown, ChevronUp} from "lucide-react";
import {Tooltip} from "@/shared/ui/Tooltip";

type RowData = Record<string, string | number | null | undefined>;
type SortDirection = 'asc' | 'desc' | null;

interface ReusableTableProps {
    data: RowData[];
    columns: string[];
    currentPage: number;
    setCurrentPage: (page: (prev: number) => number) => void;
    selectedProduct?: string;
    dateRange?: { from: string; to: string };
}

export function ReusableTable({data, columns, currentPage, setCurrentPage, selectedProduct = 'all', dateRange = { from: '', to: '' }}: ReusableTableProps) {
    const [tableData] = useState<RowData[]>(data);
    const [hoveredCol, setHoveredCol] = useState<number | null>(null);
    const [selectionStart, setSelectionStart] = useState<{ row: number; col: number } | null>(null);
    const [selectionEnd, setSelectionEnd] = useState<{ row: number; col: number } | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [sortConfig, setSortConfig] = useState<{ key: string; direction: SortDirection }>({
        key: '',
        direction: null,
    });

    const itemsPerPage = 31;

    const filteredData = tableData.filter(row => {
        const matchesProduct = selectedProduct === 'all' || row.nm_id === Number(selectedProduct);
        const rowDate = new Date(row.date as string);
        const fromDate = dateRange.from ? new Date(dateRange.from) : null;
        const toDate = dateRange.to ? new Date(dateRange.to) : null;

        const matchesDate = (!fromDate || rowDate >= fromDate) &&
            (!toDate || rowDate <= toDate);

        return matchesProduct && matchesDate;
    });

    const handleSort = (key: string) => {
        let direction: SortDirection = 'asc';
        if (sortConfig.key === key) {
            direction = sortConfig.direction === 'asc' ? 'desc' : sortConfig.direction === 'desc' ? null : 'asc';
        }
        setSortConfig({ key, direction });
    };

    const getSortIcon = (column: string) => {
        if (sortConfig.key !== column) return <ChevronsUpDown size={15}/>;
        return sortConfig.direction === 'asc' ? <ChevronUp size={15}/> : sortConfig.direction === 'desc' ? <ChevronDown size={15}/> : <ChevronsUpDown size={15}/>;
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

    const isSelected = (rowIdx: number, colIdx: number) => {
        if (!selectionStart || !selectionEnd) return false;
        const rowStart = Math.min(selectionStart.row, selectionEnd.row);
        const rowEnd = Math.max(selectionStart.row, selectionEnd.row);
        const colStart = Math.min(selectionStart.col, selectionEnd.col);
        const colEnd = Math.max(selectionStart.col, selectionEnd.col);
        return rowIdx >= rowStart && rowIdx <= rowEnd && colIdx >= colStart && colIdx <= colEnd;
    };

    useEffect(() => {
        const handleMouseUp = () => {
            setIsDragging(false);
        };

        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'c' && selectionStart && selectionEnd) {
                e.preventDefault();

                const rowStart = Math.min(selectionStart.row, selectionEnd.row);
                const rowEnd = Math.max(selectionStart.row, selectionEnd.row);
                const colStart = Math.min(selectionStart.col, selectionEnd.col);
                const colEnd = Math.max(selectionStart.col, selectionEnd.col);

                const rows = [];

                for (let r = rowStart; r <= rowEnd; r++) {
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

        window.addEventListener('mouseup', handleMouseUp);
        window.addEventListener('keydown', handleKeyDown);
        return () => {
            window.removeEventListener('mouseup', handleMouseUp);
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [selectionStart, selectionEnd, currentData, columns]);

    return (
        <>
            <div className="rounded-lg shadow-3xl bg-white">
                <table className="min-w-[1500px] w-full text-sm text-left shadow">
                    <thead className="text-gray-800 bg-white sticky top-0 z-40">
                    <tr className="font-semibold shadow-[inset_0_-1px_0_#d1d5db]">
                        {columns.map((col, idx) => (
                            <td key={idx} className="px-3 py-2 whitespace-nowrap">
                                {summableColumns.includes(col)
                                    ? totals[col]?.toLocaleString('ru-RU', {
                                        maximumFractionDigits: 2
                                    })
                                    : ''}
                            </td>
                        ))}
                    </tr>
                    <tr className="shadow-[inset_0_-1px_0_#d1d5db]">
                        {columns.map((col, idx) => (
                            <th
                                key={idx}
                                onMouseEnter={() => setHoveredCol(idx)}
                                onMouseLeave={() => setHoveredCol(null)}
                                onClick={() => handleSort(col)}
                                className={`relative px-3 py-2 whitespace-nowrap cursor-pointer ${
                                    hoveredCol === idx ? 'bg-blue-50 text-blue-700' : ''
                                } ${sortConfig.key === col ? 'bg-gray-200' : ''}`}
                            >
                                <div className="flex items-center gap-1">
                                    {russianColumnsNames[col] || col}
                                    <span className="text-xs">{getSortIcon(col)}</span>
                                </div>
                                {hoveredCol === idx && russianColumnsDescriptions[col] && (
                                    <Tooltip text={russianColumnsDescriptions[col]} />
                                )}
                            </th>
                        ))}
                    </tr>
                    </thead>
                    <tbody>
                    {currentData.map((row, rowIdx) => (
                        <tr key={rowIdx} className="hover:bg-gray-50 border-b border-gray-100">
                            {columns.map((col, colIdx) => (
                                <td
                                    key={colIdx}
                                    onMouseDown={(e) => {
                                        if (e.button === 0) {
                                            setIsDragging(true);
                                            setSelectionStart({ row: rowIdx, col: colIdx });
                                            setSelectionEnd({ row: rowIdx, col: colIdx });
                                        }
                                    }}
                                    onMouseEnter={() => {
                                        if (isDragging) {
                                            setSelectionEnd({ row: rowIdx, col: colIdx });
                                        }
                                    }}
                                    className={`select-none px-3 py-2 whitespace-nowrap ${
                                        isSelected(rowIdx, colIdx)
                                            ? 'ring-blue-500 bg-blue-100 text-blue-700'
                                            : `${getCellColor(col, row[col])} ${
                                                hoveredCol === colIdx ? 'bg-blue-50 text-blue-700' : ''
                                            }`
                                    }`}
                                >
                                    {typeof row[col] === 'number' 
                                        ? Number(row[col]).toLocaleString('ru-RU', {
                                            minimumFractionDigits: 0,
                                            maximumFractionDigits: 2
                                        })
                                        : row[col] ?? '-'}
                                </td>
                            ))}
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
            <div className="flex items-center justify-between mt-4 ml-9">
                <div className="text-sm text-gray-700">
                    Показано {startIndex + 1}-{Math.min(endIndex, sortedData.length)} из {sortedData.length} записей
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => setCurrentPage((prev: number) => Math.max(prev - 1, 1))}
                        disabled={currentPage === 1}
                        className="cursor-pointer px-3 py-1 border rounded-lg disabled:opacity-50 text-blue-600"
                    >
                        Назад
                    </button>
                    <span className="px-3 py-1">
                        Страница {currentPage} из {totalPages}
                    </span>
                    <button
                        onClick={() => setCurrentPage((prev: number) => Math.min(prev + 1, totalPages))}
                        disabled={currentPage === totalPages}
                        className="cursor-pointer px-3 py-1 border rounded-lg disabled:opacity-50 text-blue-600"
                    >
                        Вперед
                    </button>
                </div>
            </div>
        </>
    )
}
