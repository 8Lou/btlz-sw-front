import type { ColumnDef, Row } from '@tanstack/react-table';

const EMPTY_TEXT_VALUES = new Set(['', '-', '—']);

export function isEmptySortableValue(value: unknown): boolean {
  if (value === null || value === undefined) {
    return true;
  }

  if (typeof value !== 'string') {
    return false;
  }

  if (EMPTY_TEXT_VALUES.has(value.trim())) {
    return true;
  }

  return value.trim() === '';
}

const getColumnSortDir = <T>(row: Row<T>, columnId: string): 1 | -1 => {
  const sortState = row._getAllCellsByColumnId()[columnId]?.column.getIsSorted();

  return sortState === 'desc' ? -1 : 1;
};

const compareFilledValues = (aValue: unknown, bValue: unknown): number => {
  if (typeof aValue === 'number' && typeof bValue === 'number') {
    return aValue - bValue;
  }

  if (typeof aValue === 'string' && typeof bValue === 'string') {
    return aValue.localeCompare(bValue);
  }

  if (typeof aValue === 'boolean' && typeof bValue === 'boolean') {
    if (aValue === bValue) return 0;

    return aValue ? 1 : -1;
  }

  if (typeof aValue === 'bigint' && typeof bValue === 'bigint') {
    if (aValue === bValue) return 0;

    return aValue > bValue ? 1 : -1;
  }

  return String(aValue).localeCompare(String(bValue));
};

// TODO: в будущем перенести сортировку на бекенд
export function emptyLastSorting<T>(rowA: Row<T>, rowB: Row<T>, columnId: string): number {
  const aValue = rowA.getValue(columnId);
  const bValue = rowB.getValue(columnId);
  const aEmpty = isEmptySortableValue(aValue);
  const bEmpty = isEmptySortableValue(bValue);

  if (aEmpty && bEmpty) return 0;

  if (aEmpty || bEmpty) {
    const dir = getColumnSortDir(rowA, columnId);

    return aEmpty ? dir : -dir;
  }

  return compareFilledValues(aValue, bValue);
}

export function createEmptyLastDefaultColumn<T>(): Partial<ColumnDef<T>> {
  return {
    sortUndefined: 'last',
    sortingFn: emptyLastSorting,
  };
}

export const nullsLastSorting = emptyLastSorting;
