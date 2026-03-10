import { ColumnName, Row } from '@/components/baseTable/types';
import { useMemo } from 'react';
import { SortDirection } from '../types/types';

interface UseTableDataProps<TRow extends Row> {
  data: TRow[];
  columns: ColumnName<TRow>[];
  currentPage: number;
  itemsPerPage: number;
  selectedProduct: string;
  dateRange: { from: string; to: string };
  hiddenRows: Set<number>;
  sortConfig: { key: '' | ColumnName<TRow>; direction: SortDirection };
  summableColumns?: ColumnName<TRow>[];
}

export function useTableData<TRow extends Row>({
  data,
  currentPage,
  itemsPerPage,
  selectedProduct,
  dateRange,
  hiddenRows,
  sortConfig,
  summableColumns,
}: UseTableDataProps<TRow>) {
  const filteredData = useMemo(() => {
    const safeData = Array.isArray(data) ? data : [];

    const filtered = safeData
      .filter((row) => {
        const dryRow = row as { nm_id: number; date: string }; // TODO: Почему строго ожидается наличие этих полей
        const matchesProduct =
          selectedProduct === 'all' || dryRow.nm_id === Number(selectedProduct);
        const rowDate = new Date(dryRow.date as string);
        const fromDate = dateRange.from ? new Date(dateRange.from) : null;
        const toDate = dateRange.to ? new Date(dateRange.to) : null;
        const matchesDate = (!fromDate || rowDate >= fromDate) && (!toDate || rowDate <= toDate);
        return matchesProduct && matchesDate;
      })
      .filter((_, idx) => !hiddenRows.has(idx));

    return filtered;
  }, [data, selectedProduct, dateRange, hiddenRows]);

  const sortedData = useMemo(() => {
    if (!sortConfig.key || !sortConfig.direction) {
      return filteredData;
    }

    const sorted = [...filteredData].sort((a, b) => {
      if (sortConfig.key === '') {
        // TODO: Скорее всего ожидается, что сортировки нет
        return 0;
      }

      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];

      const aIsNull = aValue === null || aValue === undefined || aValue === '';
      const bIsNull = bValue === null || bValue === undefined || bValue === '';

      if (aIsNull && bIsNull) {
        return 0;
      }

      if (sortConfig.direction === 'asc') {
        if (aIsNull) return 1;
        if (bIsNull) return -1;
      } else {
        if (aIsNull) return -1;
        if (bIsNull) return 1;
      }

      if (typeof aValue === 'number' && typeof bValue === 'number') {
        const result = sortConfig.direction === 'asc' ? aValue - bValue : bValue - aValue;
        return result;
      }

      const result =
        sortConfig.direction === 'asc'
          ? String(aValue).localeCompare(String(bValue))
          : String(bValue).localeCompare(String(aValue));
      return result;
    });

    return sorted;
  }, [filteredData, sortConfig.key, sortConfig.direction]);

  const totalPages = useMemo(
    () => (itemsPerPage === 0 ? 1 : Math.ceil(sortedData.length / itemsPerPage)),
    [sortedData, itemsPerPage],
  );

  const isServerPaginated = sortedData.length <= itemsPerPage;

  const startIndex = isServerPaginated
    ? 0
    : itemsPerPage === 0
      ? 0
      : (currentPage - 1) * itemsPerPage;
  const endIndex = isServerPaginated
    ? sortedData.length
    : itemsPerPage === 0
      ? sortedData.length
      : startIndex + itemsPerPage;

  const currentData = useMemo(() => {
    const result = isServerPaginated
      ? sortedData
      : itemsPerPage === 0
        ? sortedData
        : sortedData.slice(startIndex, endIndex);

    return result;
  }, [sortedData, startIndex, endIndex, itemsPerPage, isServerPaginated, data.length, currentPage]);

  const totals = useMemo(() => {
    const totalsObj: Record<string, number> = {};
    summableColumns?.forEach((col) => {
      totalsObj[col as string] = filteredData.reduce((sum, row) => {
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
