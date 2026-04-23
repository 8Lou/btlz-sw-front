import clsx from 'clsx';
import type { ReactNode } from 'react';
import { TanstackTable } from '@/shared/ui/table';
import type { TableConfig } from '@/shared/ui/table/config';
import type { Table } from '@tanstack/react-table';
import type { ChecklistRow } from '../model/ChecklistRow';

const baseConfig: TableConfig = {
  enableLeftShadow: true,
  headerHeight: 105,
  headerGridRows: 'auto',
  enableVirtualization: false,
  enableColumnVirtualization: false,
  enableSectionBarRowSpan: true,
  firstHeaderRowBorder: true,
  rowHeight: 40,
  trailingEmptySpacePx: 1035,
  lastDataRowBorder: true,
};

export default function ChecklistTable({
  table,
  className,
  prependHeader,
}: {
  table: Table<ChecklistRow>;
  className?: string;
  prependHeader?: ReactNode;
}) {
  const config: TableConfig = {
    ...baseConfig,
    ...(prependHeader != null && { prependHeader }),
  };

  return (
    <TanstackTable
      config={config}
      table={table}
      className={clsx(className, 'select-none checklist-row-selection')}
    />
  );
}
