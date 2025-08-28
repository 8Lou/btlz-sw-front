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
    // Проверяем, что есть ключ для сортировки
    if (!sortConfig.key || !sortConfig.direction) {
      if (sortConfig.key) {
        console.log(`🔄 Сортировка отключена для колонки "${sortConfig.key}" - возвращаем исходные данные`);
      }
      return filteredData;
    }
    
    // Логируем исходные данные (первые 5 значений)
    const originalValues = filteredData.slice(0, 5).map(row => row[sortConfig.key]);
    console.log(`📊 Исходные данные колонки "${sortConfig.key}":`, originalValues);
    
    // Выполняем сортировку
    const sorted = [...filteredData].sort((a, b) => {
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];
      
      if (typeof aValue === 'number' && typeof bValue === 'number') {
        const result = sortConfig.direction === 'asc' ? aValue - bValue : bValue - aValue;
        console.log(`🔍 Сравнение: ${aValue} ${sortConfig.direction === 'asc' ? '<' : '>'} ${bValue} = ${result}`);
        return result;
      }
      
      const result = sortConfig.direction === 'asc' 
        ? String(aValue).localeCompare(String(bValue))
        : String(bValue).localeCompare(String(aValue));
      console.log(`🔍 Сравнение строк: "${aValue}" ${sortConfig.direction === 'asc' ? '<' : '>'} "${bValue}" = ${result}`);
      return result;
    });
    
    // Логируем отсортированные данные (первые 5 значений)
    const sortedValues = sorted.slice(0, 5).map(row => row[sortConfig.key]);
    console.log(`✅ Отсортированные данные колонки "${sortConfig.key}" (${sortConfig.direction}):`, sortedValues);
    
    return sorted;
  }, [filteredData, sortConfig.key, sortConfig.direction]);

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