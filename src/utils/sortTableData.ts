import { SortDirection, SimpleTableColumn } from '@/shared/ui/simple-table/SimpleTable';

function toComparable(value: unknown): string | number {
  if (value === null || value === undefined) {
    return '';
  }

  if (value instanceof Date) {
    return value.getTime();
  }

  if (typeof value === 'number') {
    return value;
  }

  if (typeof value === 'string') {
    if (/^\d{2}\.\d{2}\.\d{4}$/.test(value)) {
      const [day, month, year] = value.split('.');

      return new Date(`${year}-${month}-${day}`).getTime();
    }

    return value.toLowerCase();
  }

  if (typeof value === 'object') {
    const primitive = (value as { valueOf: () => unknown }).valueOf?.();

    if (primitive !== value) {
      return toComparable(primitive);
    }
  }

  return String(value);
}

export function sortTableData<T extends Record<string, unknown>>(
  data: T[],
  columns: SimpleTableColumn<T>[],
  sortKey: string | null,
  sortDirection: SortDirection | null,
): T[] {
  const dataCopy = [...data];

  if (!sortKey || !sortDirection) {
    return dataCopy;
  }

  const column = columns.find((col) => col.key === sortKey && col.sortable);

  if (!column) {
    return dataCopy;
  }

  const accessor = column.sortAccessor
    ? column.sortAccessor
    : (row: T) => row[column.key as keyof T];

  return dataCopy.sort((a, b) => {
    const aValue = toComparable(accessor(a));
    const bValue = toComparable(accessor(b));

    if (typeof aValue === 'number' && typeof bValue === 'number') {
      return sortDirection === SortDirection.Asc ? aValue - bValue : bValue - aValue;
    }

    return sortDirection === SortDirection.Asc
      ? String(aValue).localeCompare(String(bValue))
      : String(bValue).localeCompare(String(aValue));
  });
}
