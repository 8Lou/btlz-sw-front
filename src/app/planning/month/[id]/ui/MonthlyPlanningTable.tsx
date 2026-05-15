'use client';

import clsx from 'clsx';
import { RefObject, useCallback, useEffect, useMemo } from 'react';
import { ApiError } from '@/api';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { ToastType } from '@/contexts/ToastContext/types';
import { TanstackTable } from '@/shared/ui/table';
import type { TableConfig } from '@/shared/ui/table/config';
import { Table } from '@tanstack/react-table';
import { MonthlyPlanningRow } from '../model/MonthlyPlanningRow';
import {
  buildTSV,
  CellSelectionRange,
  CellSelectionStoreBridge,
  getCellElement,
  normalizeRangeForCopy,
  parseTSV,
  useCellSelectionStore,
} from '@/app/planning/month/[id]/store/cellSelectionStore';
import { useCellKeyboardNavigation } from '@/shared/hooks/useCellKeyboardNavigation';
import { SelectableTableCell } from './SelectableTableCell';
import { useTableData } from '../context/TableDataContext';
import type { MonthlyPlanningUpsertItem } from '../model/types';
import type { Cell } from '@tanstack/react-table';
import type { TableBodyRowWrapperProps } from '@/shared/ui/table/TableBodyRow.types';

const LOAD_MORE_THRESHOLD_PX = 600;

const baseConfig: TableConfig = {
  enableLeftShadow: true,
  headerDropShadowPinnedColumnOnly: true,
  headerHeight: 90,
  headerGridRows: 'minmax(30px,auto) minmax(30px,auto) minmax(30px,auto)',
  enableVirtualization: false,
  enableColumnVirtualization: false,
  enableSectionBarRowSpan: true,
  lastDataRowBorder: true,
  trailingEmptySpacePx: 995,
};

type UpsertField = keyof Omit<MonthlyPlanningUpsertItem, 'nmId' | 'date'>;

function mergePastedUpsertField(
  row: Partial<MonthlyPlanningUpsertItem> & { nmId: number },
  field: UpsertField,
  value: number | null,
): void {
  Object.assign(row, { [field]: value } as Partial<MonthlyPlanningUpsertItem>);
}

const RowWrapper = ({
  children,
  rowProps,
  isSelected,
}: TableBodyRowWrapperProps<MonthlyPlanningRow>) => {
  const displayRowIndex = rowProps['data-index'];
  const isFirstRow = displayRowIndex === 0;

  return (
    <tr {...rowProps}>
      {children}
      {isSelected && (
        <td
          aria-hidden
          className={clsx(
            'pointer-events-none border-primary bg-primary-500/10',
            isFirstRow ? 'border-b' : 'border-y',
          )}
          style={{
            gridColumn: '1 / -1',
            gridRow: displayRowIndex + 1,
            zIndex: 9999,
            ...(isFirstRow ? { marginTop: 3 } : null),
          }}
        />
      )}
    </tr>
  );
}

export default function MonthlyPlanningTable({
  table,
  className,
  isLoading = false,
  hasMore = false,
  isLoadingMore = false,
  onLoadMore,
  scrollContainerRef,
}: {
  table: Table<MonthlyPlanningRow>;
  className?: string;
  isLoading?: boolean;
  hasMore?: boolean;
  isLoadingMore?: boolean;
  onLoadMore?: () => void;
  scrollContainerRef?: RefObject<HTMLDivElement | null>;
}) {
  const { onUpsertAndRefetch, editableCellStore, enqueuePlanningMutation } = useTableData();
  const { showToast } = useToast();

  const handleCopyRange = useCallback((range: CellSelectionRange) => {
    useCellSelectionStore.getState().setCopyMarquee(range);
  }, []);

  // Esc снимает «бегущую рамку» (как в Sheets).
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;

      if (useCellSelectionStore.getState().copyMarquee != null) {
        useCellSelectionStore.getState().clearCopyMarquee();
      }
    };

    window.addEventListener('keydown', onKeyDown);

    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  /**
   * Type-to-edit: при одной выделенной ячейке печать/Backspace/Delete открывает редактор.
   * TODO: слишком толстый обработчик (фокус, DOM, table, store) — вынести в хук/хелперы
   * и сузить каст `Cell<…>`.
   */
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const target = e.target;

      if (target instanceof HTMLElement) {
        const tag = target.tagName;

        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable) {
          return;
        }
      }

      const isPrintable = e.key.length === 1;
      const isClear = e.key === 'Backspace' || e.key === 'Delete';

      if (!isPrintable && !isClear) return;

      const single = useCellSelectionStore.getState().getSelectedSingleCell();

      if (!single) return;

      const cellEl = getCellElement(single);

      if (!cellEl?.querySelector('[data-editable-cell-trigger="true"]')) return;

      const t = useCellSelectionStore.getState().table;
      const visibleCell = t?.getRowModel().rows[single.row]?.getVisibleCells()[single.col];

      if (!visibleCell) return;

      e.preventDefault();
      const initial = isClear ? '' : e.key;

      editableCellStore
        .getState()
        .startEditing(visibleCell as Cell<MonthlyPlanningRow, number | null>, initial);
    };

    window.addEventListener('keydown', onKeyDown);

    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editableCellStore]);

  const handlePasteText = useCallback(
    (text: string, range: CellSelectionRange) => {
      if (!onUpsertAndRefetch) return;

      const matrix = parseTSV(text);

      if (matrix.length === 0) return;

      const bufRows = matrix.length;
      const bufCols = matrix.reduce((m, r) => Math.max(m, r.length), 0);

      if (bufCols === 0) return;

      const startRow = range.startRow;
      const startCol = range.startCol;
      const selRows = range.endRow - range.startRow + 1;
      const selCols = range.endCol - range.startCol + 1;
      const isSingleCellBuffer = bufRows === 1 && bufCols === 1;

      const fillRows = isSingleCellBuffer ? selRows : bufRows;
      const fillCols = isSingleCellBuffer ? selCols : bufCols;

      const tableRows = table.getRowModel().rows;
      const accumByNmId = new Map<number, Partial<MonthlyPlanningUpsertItem> & { nmId: number }>();

      for (let r = 0; r < fillRows; r++) {
        const targetRowIdx = startRow + r;
        const targetRow = tableRows[targetRowIdx];

        if (!targetRow) continue;

        const visibleCells = targetRow.getVisibleCells();

        for (let c = 0; c < fillCols; c++) {
          const targetColIdx = startCol + c;
          const cell = visibleCells[targetColIdx];

          if (!cell) continue;

          const meta = cell.column.columnDef.meta;
          const fieldName = meta?.fieldName as UpsertField | undefined;
          const parseValue = meta?.parseValue;

          if (!fieldName || !parseValue) continue;

          const cellEl = getCellElement({ row: targetRowIdx, col: targetColIdx });

          if (!cellEl?.querySelector('[data-editable-cell-trigger="true"]')) continue;

          const text = isSingleCellBuffer
            ? (matrix[0][0] ?? '')
            : (matrix[r % bufRows]?.[c % bufCols] ?? '');
          const parsed = parseValue(text);

          if (parsed === null && text.trim() !== '') continue;

          const nmId = targetRow.original.nmId;
          const existing = accumByNmId.get(nmId) ?? { nmId };

          mergePastedUpsertField(existing, fieldName, parsed);
          accumByNmId.set(nmId, existing);
        }
      }

      if (accumByNmId.size > 0) {
        const payload = Array.from(accumByNmId.values());

        void enqueuePlanningMutation(async () => {
          await onUpsertAndRefetch(payload);
        }).catch((err: unknown) => {
          console.error('Не удалось применить вставку из буфера:', err);
          showToast(
            err instanceof ApiError
              ? err.message
              : 'Не удалось применить вставку. Попробуйте ещё раз.',
            ToastType.Error,
          );
        });
      }

      if (!isSingleCellBuffer) {
        useCellSelectionStore.getState().setSelection({
          startRow,
          startCol,
          endRow: startRow + bufRows - 1,
          endCol: startCol + bufCols - 1,
        });
      }

      useCellSelectionStore.getState().clearCopyMarquee();
    },
    [enqueuePlanningMutation, onUpsertAndRefetch, showToast, table],
  );

  useCellKeyboardNavigation({
    store: useCellSelectionStore,
    getCellElement,
    normalizeRangeForCopy,
    buildTSV,
    onCopyRange: handleCopyRange,
    onPasteText: handlePasteText,
  });

  const config = useMemo<TableConfig>(
    () => ({ ...baseConfig, hasMoreRowsBelow: hasMore }),
    [hasMore],
  );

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
    <CellSelectionStoreBridge table={table}>
      <div
        ref={wrapperCallbackRef}
        className={clsx('relative min-h-0 h-full', className, '[&_thead]:select-text')}
      >
        <TanstackTable
          config={config}
          table={table}
          isLoading={isLoading}
          className="h-full select-none"
          slots={{ TableCell: SelectableTableCell, RowWrapper }}
        />
      </div>
    </CellSelectionStoreBridge>
  );
}
