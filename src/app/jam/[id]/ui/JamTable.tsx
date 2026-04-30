import clsx from 'clsx';
import { TableLoadingOverlay, TanstackTable } from '@/shared/ui/table';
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
  enableVirtualization: true,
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
  isLoading?: boolean;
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

export function JamTable({ table, className, isLoading = false }: Props) {
  return (
    <div className={clsx('relative min-h-0', className)}>
      <TanstackTable
        config={config}
        table={table}
        className="h-full select-none"
        slots={{ RowWrapper }}
      />
      {isLoading && <TableLoadingOverlay />}
    </div>
  );
}
