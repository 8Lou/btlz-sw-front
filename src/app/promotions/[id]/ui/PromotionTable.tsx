import clsx from 'clsx';
import { TanstackTable } from '@/shared/ui/table';
import type { Table } from '@tanstack/react-table';
import { useCallback } from 'react';
import type { PromotionRow } from '@/app/promotions/[id]/types';
import PromotionDraft from '@/app/promotions/[id]/ui/PromotionDraft';
import { TableConfig } from '@/shared/ui/table/config';
import styles from './PromotionDraft.module.scss';

const config: TableConfig = {
  enableLeftShadow: true,
  headerDropShadowPinnedColumnOnly: true,
  headerHeight: 60,
  estimateRowHeight: 59,
  enableVirtualization: false,
  enableColumnVirtualization: false,
  rowOverscan: 8,
  columnOverscan: 5,
  tableClassName: 'w-fit',
  lastDataRowBorder: true,
  trailingEmptySpacePx: 1045,
};

interface Props {
  table: Table<PromotionRow>;
  className?: string;
  isLoading?: boolean;
  draftRow: PromotionRow | null;
  workspaceId: number | null;
  onDraftChange: (updates: Partial<PromotionRow>) => void;
  onDraftConfirm: () => void;
  onDraftCancel: () => void;
}

export const PromotionTable = ({
  table,
  className,
  isLoading = false,
  draftRow,
  workspaceId,
  onDraftChange,
  onDraftConfirm,
  onDraftCancel,
}: Props) => {
  const renderPinnedRow = useCallback(
    (
      props: Parameters<
        NonNullable<React.ComponentProps<typeof TanstackTable<PromotionRow>>['renderPinnedRow']>
      >[0],
    ) => (
      <PromotionDraft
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
      isLoading={isLoading}
      className={clsx(
        'h-full select-none flex-1 min-h-0',
        styles.tableWithDraftRowShadow,
        className,
      )}
      renderPinnedRow={renderPinnedRow}
    />
  );
};
