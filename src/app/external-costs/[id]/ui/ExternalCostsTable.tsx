import clsx from 'clsx';
import { TanstackTable } from '@/shared/ui/table';
import type { Table } from '@tanstack/react-table';
import type { ExternalCostRow } from '../types';

const config = {
  enableLeftShadow: true,
  headerHeight: 40,
  estimateRowHeight: 59,
  enableVirtualization: false,
  enableColumnVirtualization: false,
  rowOverscan: 8,
  columnOverscan: 5,
  tableClassName: 'border-b border-gray-600',
};

interface Props {
  table: Table<ExternalCostRow>;
  className?: string;
}

export default function ExternalCostsTable({ table, className }: Props) {
  return <TanstackTable config={config} table={table} className={clsx(className, 'select-none')} />;
}
