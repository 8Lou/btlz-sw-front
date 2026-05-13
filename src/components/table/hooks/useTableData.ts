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
  productFilter?: (row: TRow, selectedProduct: string) => boolean;
  dateFilter?: (row: TRow, dateRange: { from: string; to: string }) => boolean;
}

const defaultProductFilter = <TRow extends Row>(row: TRow, selectedProduct: string): boolean => {
  if (selectedProduct === 'all') {
    return true;
  }

  const nmIdValue = 'nm_id' in row ? row.nm_id : undefined;
  const parsedNmId = typeof nmIdValue === 'number' ? nmIdValue : Number(nmIdValue);

  return Number.isFinite(parsedNmId) && parsedNmId === Number(selectedProduct);
};

const defaultDateFilter = <TRow extends Row>(
  row: TRow,
  dateRange: { from: string; to: string },
): boolean => {
  if (!dateRange.from && !dateRange.to) {
    return true;
  }

  const dateValue = 'date' in row ? row.date : undefined;

  if (!dateValue) {
    return false;
  }

  const rowDate = new Date(String(dateValue));

  if (Number.isNaN(rowDate.getTime())) {
    return false;
  }

  const fromDate = dateRange.from ? new Date(dateRange.from) : null;
  const toDate = dateRange.to ? new Date(dateRange.to) : null;

  return (!fromDate || rowDate >= fromDate) && (!toDate || rowDate <= toDate);
};

export function useTableData<TRow extends Row>({
  data,
  currentPage,
  itemsPerPage,
  selectedProduct,
  dateRange,
  hiddenRows,
  sortConfig,
  summableColumns,
  productFilter = defaultProductFilter,
  dateFilter = defaultDateFilter,
}: UseTableDataProps<TRow>) {
  const filteredData = useMemo(() => {
    const safeData = Array.isArray(data) ? data : [];

    const filtered = safeData
      .filter((row) => productFilter(row, selectedProduct) && dateFilter(row, dateRange))
      .filter((_, idx) => !hiddenRows.has(idx));

    return filtered;
  }, [data, selectedProduct, dateRange, hiddenRows, productFilter, dateFilter]);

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
