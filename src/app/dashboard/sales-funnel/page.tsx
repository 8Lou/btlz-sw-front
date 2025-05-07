'use client';

import { useState } from 'react';
import data from '@/mocks/checkListData.json';
import {
    checkListColumnDescriptions,
    checkListColumnMap,
} from '@/consts/checkListColumns';
import { getCellColor } from '@/utils/getCellColor';

type RowData = Record<string, string | number>;
type SortDirection = 'asc' | 'desc' | null;

// Столбцы которые суммируются
const summableColumns = [
    'open_card_count',
    'views_auto',
    'clicks_auto',
    'adv_sum_auto',
    'clicks_keywords',
    'adv_sum_keywords',
    'views_search',
    'clicks_search',
    'adv_sum_search',
    'open_card_count_jam',
    'external_costs',
    'adv_sum',
    'valuation_count',
    'in_way_to_client',
    'in_way_from_client',
    'returns_plan',
    'stocks',
    'stocks_rub',
    'returns_plan_rub',
    'all_stocks_rub',
    'add_to_cart_count',
    'orders_sum_rub',
    'orders_count',
    'promo_sum',
    'promo_count',
    'buyouts_sum_rub',
    'buyouts_count',
    'profit_without_adv',
    'profit_with_adv'
];

export default function ChecklistTable() {
    const [tableData] = useState<RowData[]>(data);
    const [columns] = useState<string[]>(Object.keys(data[0]));
    const [hoveredCol, setHoveredCol] = useState<number | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedProduct, setSelectedProduct] = useState<string>('all');
    const [dateRange, setDateRange] = useState({
        from: '',
        to: ''
    });
    const [sortConfig, setSortConfig] = useState<{ key: string; direction: SortDirection }>({
        key: '',
        direction: null,
    });
    const itemsPerPage = 31;

    const products = Array.from(new Set(tableData.map(row => row.nm_id))).sort((a, b) =>
        typeof a === 'number' && typeof b === 'number' ? a - b : 0
    );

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
            if (sortConfig.direction === 'asc') direction = 'desc';
            else if (sortConfig.direction === 'desc') direction = null;
        }
        setSortConfig({ key, direction });
    };

    const sortedData = [...filteredData].sort((a, b) => {
        if (!sortConfig.direction) return 0;

        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];

        if (typeof aValue === 'number' && typeof bValue === 'number') {
            return sortConfig.direction === 'asc' ? aValue - bValue : bValue - aValue;
        }

        const aString = String(aValue);
        const bString = String(bValue);
        return sortConfig.direction === 'asc'
            ? aString.localeCompare(bString)
            : bString.localeCompare(aString);
    });

    const totalPages = Math.ceil(sortedData.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const currentData = sortedData.slice(startIndex, endIndex);

    const getSortIcon = (column: string) => {
        if (sortConfig.key !== column) return '↕️';
        return sortConfig.direction === 'asc' ? '↑' : sortConfig.direction === 'desc' ? '↓' : '↕️';
    };

    // Calculate totals for the filtered data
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

    const totals = calculateTotals(filteredData);

    return (
        <div className="p-4 ml-20">
            <div className="flex flex-col gap-4 mb-4">
                <h1 className="text-2xl font-semibold">📋 Чек-лист по товарам</h1>

                <div className="flex gap-4 items-center">
                    <select
                        value={selectedProduct}
                        onChange={(e) => {
                            setSelectedProduct(e.target.value);
                            setCurrentPage(1);
                        }}
                        className="px-3 py-2 border rounded-md bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="all">Все товары</option>
                        {products.map((productId) => (
                            <option key={`product-${productId}`} value={productId}>
                                Товар {productId}
                            </option>
                        ))}
                    </select>

                    <div className="flex items-center gap-2">
                        <input
                            type="date"
                            value={dateRange.from}
                            onChange={(e) => {
                                setDateRange(prev => ({ ...prev, from: e.target.value }));
                                setCurrentPage(1);
                            }}
                            className="px-3 py-2 border rounded-md bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <span>—</span>
                        <input
                            type="date"
                            value={dateRange.to}
                            onChange={(e) => {
                                setDateRange(prev => ({ ...prev, to: e.target.value }));
                                setCurrentPage(1);
                            }}
                            className="px-3 py-2 border rounded-md bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                </div>
            </div>

            <div className="overflow-x-auto w-full">
                <table className="min-w-[1500px] w-full border border-gray-200 text-sm text-left bg-white shadow">
                    <thead className="bg-gray-100 text-gray-700 top-0 z-10">
                    <tr>
                        {columns.map((col, idx) => (
                            <th
                                key={idx}
                                title={checkListColumnDescriptions[col] || ''}
                                onMouseEnter={() => setHoveredCol(idx)}
                                onMouseLeave={() => setHoveredCol(null)}
                                onClick={() => handleSort(col)}
                                className={`px-3 py-2 border-b border-gray-200 whitespace-nowrap cursor-pointer ${
                                    hoveredCol === idx ? 'bg-blue-50 text-blue-700' : ''
                                } ${sortConfig.key === col ? 'bg-gray-200' : ''}`}
                            >
                                <div className="flex items-center gap-1">
                                    {checkListColumnMap[col] || col}
                                    <span className="text-xs">{getSortIcon(col)}</span>
                                </div>
                            </th>
                        ))}
                    </tr>
                    </thead>

                    <tbody>
                    {currentData.map((row, i) => (
                        <tr key={i} className="hover:bg-gray-50 border-b border-gray-100">
                            {columns.map((col, idx) => (
                                <td
                                    key={idx}
                                    className={`px-3 py-2 whitespace-nowrap ${
                                        getCellColor(col, row[col])
                                    } ${
                                        hoveredCol === idx
                                            ? 'bg-blue-50 text-blue-700'
                                            : ''
                                    }`}
                                >
                                    {row[col] ?? '-'}
                                </td>
                            ))}
                        </tr>
                    ))}
                    {/* Totals row */}
                    <tr className="bg-gray-50 font-semibold border-t-2 border-gray-300">
                        {columns.map((col, idx) => (
                            <td
                                key={idx}
                                className="px-3 py-2 whitespace-nowrap"
                            >
                                {summableColumns.includes(col)
                                    ? totals[col]?.toLocaleString('ru-RU', {
                                        maximumFractionDigits: 2
                                      })
                                    : '-'}
                            </td>
                        ))}
                    </tr>
                    </tbody>
                </table>
            </div>

            <div className="flex items-center justify-between mt-4">
                <div className="text-sm text-gray-700">
                    Показано {startIndex + 1}-{Math.min(endIndex, sortedData.length)} из {sortedData.length} записей
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                        disabled={currentPage === 1}
                        className="cursor-pointer px-3 py-1 border rounded disabled:opacity-50"
                    >
                        Назад
                    </button>
                    <span className="px-3 py-1">
                        Страница {currentPage} из {totalPages}
                    </span>
                    <button
                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                        disabled={currentPage === totalPages}
                        className="cursor-pointer px-3 py-1 border rounded disabled:opacity-50"
                    >
                        Вперед
                    </button>
                </div>
            </div>
        </div>
    );
}
