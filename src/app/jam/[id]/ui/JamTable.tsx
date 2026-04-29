import clsx from 'clsx';
import { TanstackTable } from '@/shared/ui/table';
import { rowSelectionOverlayClassName } from '@/shared/ui/table/rowSelectionOverlay';
import type { TableBodyRowWrapperProps } from '@/shared/ui/table/TableBodyRow.types';
import { type Table } from '@tanstack/react-table';
import { type WbJamRowDto } from '@/api/model/wb-jam.types';
import { type TableConfig } from '@/shared/ui/table/config';

const config: TableConfig = {
  enableLeftShadow: true,
  headerDropShadowPinnedColumnOnly: true,
  headerHeight: 90,
  rowHeight: 40,
  estimateRowHeight: 40,
  enableVirtualization: false,
  enableColumnVirtualization: false,
  rowOverscan: 8,
  columnOverscan: 5,
  lastDataRowBorder: true,
  trailingEmptySpacePx: 1030,
  headerGridRows: '60px 30px',
  tableClassName: 'border-b border-gray-600 w-fit',
  firstHeaderRowBorder: true,
};

interface Props {
  table: Table<WbJamRowDto>;
  className?: string;
}

function RowWrapper({
  row,
  children,
  rowProps,
  isSelected,
}: TableBodyRowWrapperProps<WbJamRowDto>) {
  const { className: rowClassName, ...restRowProps } = rowProps;

  return (
    <tr
      className={clsx(
        'relative',
        isSelected && 'before:z-15!',
        isSelected && rowSelectionOverlayClassName(row.index),
        rowClassName,
      )}
      {...restRowProps}
    >
      {children}
    </tr>
  );
}

export function JamTable({ table, className }: Props) {
  return (
    <TanstackTable
      config={config}
      table={table}
      className={clsx('select-none', className)}
      slots={{ RowWrapper }}
    />
  );
}
