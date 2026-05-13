import clsx from 'clsx';
import { flexRender, type Header, type Table } from '@tanstack/react-table';
import SortIcon from '@/shared/ui/table/SortIcon';
import type { EntryPointsRow } from '../model/entryPointsTypes';
import styles from './EntryPointsTable.module.scss';

interface Props {
  table: Table<EntryPointsRow>;
  leftCell?: React.ReactNode;
  isSortable?: boolean;
}

const renderSortableHeader = (header: Header<EntryPointsRow, unknown>) => {
  if (!header.column.getCanSort()) {
    return flexRender(header.column.columnDef.header, header.getContext());
  }

  const sortDir = header.column.getIsSorted();
  const sortState = sortDir === 'asc' || sortDir === 'desc' ? sortDir : 'none';
  const handleClick = header.column.getToggleSortingHandler();

  return (
    <button type="button" className={styles.sortableCell} onClick={handleClick}>
      <span>{flexRender(header.column.columnDef.header, header.getContext())}</span>
      <SortIcon width={12} height={12} sortState={sortState} />
    </button>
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
              <th key={header.id} className={clsx(meta?.thClassName)}>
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
