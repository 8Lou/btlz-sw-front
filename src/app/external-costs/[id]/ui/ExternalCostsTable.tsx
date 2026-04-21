import clsx from 'clsx';
import { TanstackTable } from '@/shared/ui/table';
import type { TableConfig } from '@/shared/ui/table/config';
import type { Table } from '@tanstack/react-table';
import { useCallback } from 'react';
import type { ExternalCostRow } from '../types';
import ExternalCostsDraft from './ExternalCostsDraft';
import styles from './ExternalCostsDraft.module.scss';

const config: TableConfig = {
  enableLeftShadow: true,
  headerHeight: 40,
  estimateRowHeight: 59,
  enableVirtualization: false,
  enableColumnVirtualization: false,
  rowOverscan: 8,
  columnOverscan: 5,
  lastDataRowBorder: true,
  trailingEmptySpacePx: 1080,
  tableClassName: 'border-b border-gray-600 w-fit',
};

interface Props {
  table: Table<ExternalCostRow>;
  className?: string;
  draftRow: ExternalCostRow | null;
  workspaceId: number | null;
  onDraftChange: (updates: Partial<ExternalCostRow>) => void;
  onDraftConfirm: () => void;
  onDraftCancel: () => void;
}

export default function ExternalCostsTable({
  table,
  className,
  draftRow,
  workspaceId,
  onDraftChange,
  onDraftConfirm,
  onDraftCancel,
}: Props) {
  const renderPinnedRow = useCallback(
    (
      props: Parameters<
        NonNullable<React.ComponentProps<typeof TanstackTable<ExternalCostRow>>['renderPinnedRow']>
      >[0],
    ) => (
      <ExternalCostsDraft
        {...props}
        draftRow={draftRow}
        workspaceId={workspaceId}
        onDraftChange={onDraftChange}
        onDraftConfirm={onDraftConfirm}
        onDraftCancel={onDraftCancel}
      />
    ),
    [draftRow, workspaceId, onDraftChange, onDraftConfirm, onDraftCancel],
  );

  return (
    <TanstackTable
      config={config}
      table={table}
      className={clsx(className, 'select-none', styles.tableWithDraftRowShadow)}
      renderPinnedRow={renderPinnedRow}
    />
  );
}
