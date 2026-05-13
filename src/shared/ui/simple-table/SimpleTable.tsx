import React from 'react';
import clsx from 'clsx';
import styles from './SimpleTable.module.scss';
import FilterIcon from '@/icons/FilterIcon';

export enum SortDirection {
  Asc = 'asc',
  Desc = 'desc',
}

export type Align = 'left' | 'center' | 'right';

type StyleProp<T> = React.CSSProperties | ((row: T) => React.CSSProperties | undefined);
type ClassNameProp<T> = string | undefined | ((row: T) => string | undefined);

export interface SimpleTableColumn<T> {
  key: keyof T | string;
  title: string;
  sortable?: boolean;
  align?: Align;
  width?: string | number;
  headerStyle?: React.CSSProperties;
  headerClassName?: string;
  cellStyle?: StyleProp<T>;
  cellClassName?: ClassNameProp<T>;
  render?: (row: T, index: number) => React.ReactNode;
  sortAccessor?: (row: T) => string | number | Date | null | undefined;
}

export interface SimpleTableProps<T> {
  columns: SimpleTableColumn<T>[];
  data: T[];
  sortKey?: string | null;
  sortDirection?: SortDirection | null;
  onSort?: (key: string) => void;
  rowKey?: (row: T, index: number) => React.Key;
  emptyText?: string;
  className?: string;
}

export const SimpleTable = <T extends Record<string, unknown>>({
  columns,
  data,
  sortKey,
  sortDirection,
  onSort,
  rowKey,
  emptyText = 'Нет данных',
  className,
}: SimpleTableProps<T>) => {
  const renderSortIcon = (columnKey: string) => {
    const isSorted = sortKey === columnKey;

    if (!isSorted || !sortDirection) {
      return <FilterIcon color="var(--color-gray-700)" className={styles.sortIcon} />;
    }

    if (sortDirection === SortDirection.Desc) {
      return <FilterIcon color="var(--color-gray-700)" className={styles.sortIconDesc} />;
    }

    return <FilterIcon color="var(--color-gray-700)" className={styles.sortIconAsc} />;
  };

  const getRowKey = (row: T, index: number) => {
    if (rowKey) {
      return rowKey(row, index);
    }

    const fallback = columns[0]?.key;

    return fallback && row[fallback as keyof T] !== undefined
      ? (row[fallback as keyof T] as React.Key)
      : index;
  };

  return (
    <table className={clsx(styles.table, className)}>
      <thead className={styles.thead}>
        <tr>
          {columns.map((column) => {
            const columnKey = String(column.key);
            const isSorted = sortKey === columnKey;

            const headerWidthStyle =
              column.width === '100%'
                ? { width: 'auto', minWidth: 0 }
                : column.width
                  ? { width: column.width, minWidth: column.width }
                  : {};

            return (
              <th
                key={columnKey}
                className={clsx(
                  styles.th,
                  column.headerClassName,
                  isSorted && styles.thSorted,
                  column.align === 'center' && styles.alignCenter,
                  column.align === 'right' && styles.alignRight,
                  column.align === 'left' && styles.alignLeft,
                )}
                style={{ ...headerWidthStyle, ...column.headerStyle }}
              >
                <div className={styles.headerContent}>
                  <span>{column.title}</span>
                  {column.sortable && onSort && (
                    <button
                      type="button"
                      className={styles.sortButton}
                      onClick={() => onSort(columnKey)}
                    >
                      {renderSortIcon(columnKey)}
                    </button>
                  )}
                </div>
              </th>
            );
          })}
        </tr>
      </thead>
      <tbody className={styles.tbody}>
        {data.length === 0 ? (
          <tr className={styles.row}>
            <td className={styles.td} colSpan={columns.length}>
              <div className={styles.emptyState}>{emptyText}</div>
            </td>
          </tr>
        ) : (
          data.map((row, rowIndex) => (
            <tr key={getRowKey(row, rowIndex)} className={styles.row}>
              {columns.map((column) => {
                const columnKey = String(column.key);
                const value = column.render
                  ? column.render(row, rowIndex)
                  : (row[column.key as keyof T] as React.ReactNode);

                const cellStyle =
                  typeof column.cellStyle === 'function' ? column.cellStyle(row) : column.cellStyle;
                const cellClassName =
                  typeof column.cellClassName === 'function'
                    ? column.cellClassName(row)
                    : column.cellClassName;

                const cellWidthStyle =
                  column.width === '100%'
                    ? { width: 'auto', minWidth: 0 }
                    : column.width
                      ? { width: column.width, minWidth: column.width }
                      : {};

                return (
                  <td
                    key={`${columnKey}-${rowIndex}`}
                    className={clsx(
                      styles.td,
                      column.align === 'center' && styles.alignCenter,
                      column.align === 'right' && styles.alignRight,
                      column.align === 'left' && styles.alignLeft,
                      cellClassName,
                    )}
                    style={{ ...cellWidthStyle, ...cellStyle }}
                  >
                    {value}
                  </td>
                );
              })}
            </tr>
          ))
        )}
      </tbody>
    </table>
  );
}

export default SimpleTable;
