import { TanstackTable } from '@/shared/ui/table';
import Spinner from '@/shared/ui/spinner/Spinner';
import { createEditableCellContext } from '@/shared/ui/table/cells/editable/createEditableCellContext';
import {
  createEditableCellStore,
  useCreateEditableCellStore,
} from '@/shared/ui/table/cells/editable/useCreateEditableCellStore';
import { TableConfig } from '@/shared/ui/table/config';
import { rowSelectionOverlayClassName } from '@/shared/ui/table/rowSelectionOverlay';
import type { TableBodyRowWrapperProps } from '@/shared/ui/table/TableBodyRow.types';
import { Row, Table } from '@tanstack/react-table';
import clsx from 'clsx';
import { RefObject, useCallback, useEffect } from 'react';
import { UnitRow } from '@/app/unit/[id]/model';
import useExpenseAccountingStore from '@/app/unit/[id]/model/useExpenseAccountingStore';
import ExpenseAccountingRow from '@/app/unit/[id]/ui/ExpenseAccountingRow';

const config: TableConfig = {
  enableLeftShadow: true,
  headerHeight: 80,
  estimateRowHeight: 60,
  enableVirtualization: true,
  enableColumnVirtualization: false,
  rowOverscan: 5,
  columnOverscan: 5,
  enableHeaderGroupSeparator: true,
};

const LOAD_MORE_THRESHOLD_PX = 600;

const defaultStore = createEditableCellStore<UnitRow, number | null>();
export const UnitEditingContext = createEditableCellContext<UnitRow, number | null>(defaultStore);

function RowWrapper({ row, children, rowProps, isSelected }: TableBodyRowWrapperProps<UnitRow>) {
  const { className: rowClassName, ...restRowProps } = rowProps;
  return (
    <tr
      className={clsx(isSelected && rowSelectionOverlayClassName(row.index), rowClassName)}
      {...restRowProps}
    >
      {children}
    </tr>
  );
}

function renderExpandedRow(row: Row<UnitRow>) {
  return <ExpenseAccountingRow row={row} />;
}

export default function UnitTable({
  table,
  className,
  hasMore = false,
  isLoading = false,
  isLoadingMore = false,
  onLoadMore,
  scrollContainerRef,
}: {
  table: Table<UnitRow>;
  className?: string;
  hasMore?: boolean;
  isLoading?: boolean;
  isLoadingMore?: boolean;
  onLoadMore?: () => void;
  scrollContainerRef?: RefObject<HTMLDivElement | null>;
}) {
  const editableCellStore = useCreateEditableCellStore<UnitRow, number | null>();
  const { activeNmId } = useExpenseAccountingStore();

  const wrapperCallbackRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (scrollContainerRef) {
        scrollContainerRef.current = node?.querySelector<HTMLDivElement>('[role="grid"]') ?? null;
      }
    },
    [scrollContainerRef],
  );

  useEffect(() => {
    const scrollContainer = scrollContainerRef?.current;

    if (!scrollContainer || !onLoadMore || !hasMore) {
      return;
    }

    const handleScroll = () => {
      if (isLoadingMore) {
        return;
      }

      const distanceToBottom =
        scrollContainer.scrollHeight - scrollContainer.scrollTop - scrollContainer.clientHeight;

      if (distanceToBottom > LOAD_MORE_THRESHOLD_PX) {
        return;
      }

      const rows = table.getRowModel().rows;
      if (rows.length === 0) {
        return;
      }

      onLoadMore();
    };

    handleScroll();
    scrollContainer.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      scrollContainer.removeEventListener('scroll', handleScroll);
    };
  }, [table, hasMore, isLoadingMore, onLoadMore, scrollContainerRef]);

  return (
    <UnitEditingContext value={editableCellStore}>
      <div ref={wrapperCallbackRef} className={clsx('relative min-h-0', className)}>
        <TanstackTable
          config={config}
          table={table}
          className="h-full"
          slots={{ RowWrapper }}
          renderExpandedRow={renderExpandedRow}
          getIsRowExpanded={(row) => row.original.nmId === activeNmId}
          accordionHeight={328}
        />
        {isLoading && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/55 backdrop-blur-[1px]">
            <Spinner size={28} />
          </div>
        )}
      </div>
    </UnitEditingContext>
  );
}
