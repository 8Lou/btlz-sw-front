import clsx from 'clsx';
import { flexRender, type Header, type Table } from '@tanstack/react-table';
import type { EntryPointsRow } from '../model/entryPointsTypes';
import SortableMetricCell from './SortableMetricCell';
import styles from './EntryPointsTable.module.scss';

interface Props {
  table: Table<EntryPointsRow>;
  leftCell?: React.ReactNode;
  isSortable?: boolean;
}

const renderSortableHeader = (header: Header<EntryPointsRow, unknown>) => {
  const sortDir = header.column.getIsSorted();
  const sortState = sortDir === 'asc' || sortDir === 'desc' ? sortDir : 'none';
  const handleClick = header.column.getCanSort() ? header.column.getToggleSortingHandler() : undefined;

  return (
    <SortableMetricCell sortState={sortState} onClick={handleClick}>
      {flexRender(header.column.columnDef.header, header.getContext())}
    </SortableMetricCell>
  );
};

const EntryPointsTableHeader = ({ table, leftCell, isSortable = false }: Props) => {
  const headerGroups = table.getHeaderGroups();
  const groupRow = headerGroups[0];
  const subRow = headerGroups[1];

  return (
    <thead>
      <tr className={styles.groupRow}>
        {leftCell !== undefined && (
          <th className={styles.leftHeaderCell} rowSpan={2}>
            <div className={styles.leftHeaderInner}>{leftCell}</div>
          </th>
        )}
        <th className={styles.sourceColHeader} rowSpan={2}>
          Источник
        </th>
        {groupRow.headers.map((header) => {
          const meta = header.column.columnDef.meta;
          const spanAllRows = meta?.spanAllRows === true;

          return (
            <th
              key={header.id}
              className={clsx(meta?.thClassName)}
              colSpan={spanAllRows ? undefined : header.colSpan}
              rowSpan={spanAllRows ? 2 : 1}
            >
              {flexRender(header.column.columnDef.header, header.getContext())}
            </th>
          );
        })}
      </tr>
      {subRow && (
        <tr className={styles.subRow}>
          {subRow.headers.map((header) => {
            const meta = header.column.columnDef.meta;

            if (meta?.hideHeader === true || meta?.spanAllRows === true) return null;

            return (
              <th
                key={header.id}
                className={clsx(meta?.thClassName, isSortable && styles.sortableMetricCell)}
              >
                {isSortable
                  ? renderSortableHeader(header)
                  : flexRender(header.column.columnDef.header, header.getContext())}
              </th>
            );
          })}
        </tr>
      )}
    </thead>
  );
};

export default EntryPointsTableHeader;
