import { useMemo } from 'react';
import { Row, SortDirection } from '../types/types';

interface UseTableDataProps {
  data: Row[];
  columns: string[];
  currentPage: number;
  itemsPerPage: number;
  selectedProduct: string;
  dateRange: { from: string; to: string };
  hiddenRows: Set<number>;
  sortConfig: { key: string; direction: SortDirection };
  summableColumns?: string[];
}

export function useTableData({
  data,
  currentPage,
  itemsPerPage,
  selectedProduct,
  dateRange,
  hiddenRows,
  sortConfig,
  summableColumns
}: UseTableDataProps) {
  const filteredData = useMemo(() => {
    const safeData = Array.isArray(data) ? data : [];
    return safeData.filter(row => {
      const matchesProduct = selectedProduct === 'all' || row.nm_id === Number(selectedProduct);
      const rowDate = new Date(row.date as string);
      const fromDate = dateRange.from ? new Date(dateRange.from) : null;
      const toDate = dateRange.to ? new Date(dateRange.to) : null;
      const matchesDate = (!fromDate || rowDate >= fromDate) && (!toDate || rowDate <= toDate);
      return matchesProduct && matchesDate;
    }).filter((_, idx) => !hiddenRows.has(idx));
  }, [data, selectedProduct, dateRange, hiddenRows]);

  // Сортировка
  const sortedData = useMemo(() => {
    if (!sortConfig.direction) return filteredData;
    return [...filteredData].sort((a, b) => {
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];
      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return sortConfig.direction === 'asc' ? aValue - bValue : bValue - aValue;
      }
      return String(aValue).localeCompare(String(bValue));
    });
  }, [filteredData, sortConfig]);

  // Пагинация
  const totalPages = useMemo(() => Math.ceil(sortedData.length / itemsPerPage), [sortedData, itemsPerPage]);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentData = useMemo(() => sortedData.slice(startIndex, endIndex), [sortedData, startIndex, endIndex]);

  const totals = useMemo(() => {
    const totalsObj: Record<string, number> = {};
    summableColumns?.forEach(col => {
      totalsObj[col] = filteredData.reduce((sum, row) => {
        const value = row[col];
        return sum + (typeof value === 'number' ? value : 0);
      }, 0);
    });
    return totalsObj;
  }, [filteredData, summableColumns]);

  return {
    filteredData,
    sortedData,
    currentData,
    totals,
    totalPages,
    startIndex,
    endIndex,
  };
} 