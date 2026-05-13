import type { Row } from '@tanstack/react-table';

const isEmpty = (v: unknown): boolean => v == null || v === '';

const getColumnSortDir = <T>(row: Row<T>, columnId: string): 1 | -1 => {
  const cell = row._getAllCellsByColumnId()[columnId];

  return cell?.column.getIsSorted() === 'desc' ? -1 : 1;
};

export function nullsLastSorting<T>(rowA: Row<T>, rowB: Row<T>, columnId: string): number {
  const aValue = rowA.getValue(columnId);
  const bValue = rowB.getValue(columnId);
  const aEmpty = isEmpty(aValue);
  const bEmpty = isEmpty(bValue);

  if (aEmpty && bEmpty) return 0;

  if (aEmpty || bEmpty) {
    const dir = getColumnSortDir(rowA, columnId);

    return aEmpty ? dir : -dir;
  }

  if (typeof aValue === 'number' && typeof bValue === 'number') {
    return aValue - bValue;
  }

  return String(aValue).localeCompare(String(bValue));
}
