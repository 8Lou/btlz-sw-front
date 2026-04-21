import clsx from 'clsx';
import { TanstackTable } from '@/shared/ui/table';
import { type Table } from '@tanstack/react-table';
import { type WbJamRowDto } from '@/api/model/wb-jam.types';
import { type TableConfig } from '@/shared/ui/table/config';

const config: TableConfig = {
  enableLeftShadow: true,
  headerHeight: 90,
  rowHeight: 40,
  estimateRowHeight: 40,
  enableVirtualization: false,
  enableColumnVirtualization: false,
  rowOverscan: 8,
  columnOverscan: 5,
  lastDataRowBorder: true,
  trailingEmptySpacePx: 1030,
  tableClassName: 'border-b border-gray-600 w-fit',
};

interface Props {
  table: Table<WbJamRowDto>;
  className?: string;
}

export function JamTable({ table, className }: Props) {
  return <TanstackTable config={config} table={table} className={clsx('select-none', className)} />;
}
