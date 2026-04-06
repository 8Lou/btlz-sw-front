import clsx from 'clsx';
import { TanstackTable } from '@/shared/ui/table';
import type { TableConfig } from '@/shared/ui/table/config';
import type { Table } from '@tanstack/react-table';
import type { ChecklistRow } from '../model/ChecklistRow';

const config: TableConfig = {
  enableLeftShadow: true,
  headerHeight: 105,
  headerGridRows: 'auto',
  enableVirtualization: false,
  enableColumnVirtualization: false,
  enableSectionBarRowSpan: true,
  rowHeight: 40,
};

export default function ChecklistTable({
  table,
  className,
}: {
  table: Table<ChecklistRow>;
  className?: string;
}) {
  return <TanstackTable config={config} table={table} className={clsx(className, 'select-none')} />;
}
