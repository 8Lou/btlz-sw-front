'use client';

import { memo, useMemo, useState } from 'react';
import clsx from 'clsx';
import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type Row,
  type SortingState,
} from '@tanstack/react-table';
import { actionPlanColumns } from '../model/actionPlanColumns';
import {
  type ActionPlanRow,
  type ActionPlanStatus,
  type TaskTint,
} from '../model/action-plan.types';
import type { TaskComment } from '../model/useTaskComments';
import { ActionPlanTableProvider, type ActionPlanTableCtx } from './ActionPlanTableContext';

interface Props {
  rows: ActionPlanRow[];
  setStatus: (rowId: string, status: ActionPlanStatus) => void;
  firstSeen?: Record<string, string>;
  statusSince?: Record<string, string>;
  comments?: Record<string, TaskComment[]>;
  expandedLogGroups?: ReadonlySet<string>;
  onToggleLogGroup?: (key: string) => void;
  onAddComment?: (taskId: string, text: string) => void;
  onUpdateComment?: (taskId: string, commentId: string, text: string) => void;
  onRemoveComment?: (taskId: string, commentId: string) => void;
  stickyHeader?: boolean;
  stickyTop?: number;
}

const EMPTY_MAP: Record<string, never> = {};
const EMPTY_SET: ReadonlySet<string> = new Set();
const NOOP = () => {};
const NOOP_TOGGLE: (key: string) => void = () => {};

const tintRowBg: Record<TaskTint, string> = {
  pause: 'bg-rose-50',
  growth: 'bg-emerald-50',
  supply: 'bg-blue-50',
  conversion: 'bg-yellow-50',
  neutral: 'bg-white',
};

const ROW_BG_BY_STATUS: Partial<Record<ActionPlanStatus, string>> = {
  done: 'bg-gray-100',
  deleted: 'bg-rose-100',
};

// Memo-строка: react-table создаёт новый Row-объект каждый рендер, поэтому
// сравниваем по row.original — он стабилен для нетронутых строк (см. rows.map
// в useActionPlan). Тяжёлые ячейки (цель/причины, фото) при смене статуса не
// перерисовываются; перерисовываются только ячейки-потребители контекста.
const ActionPlanTableRow = memo(
  function ActionPlanTableRow({ row }: { row: Row<ActionPlanRow> }) {
    const { status, tint, _logGroup } = row.original;
    const rowBg = ROW_BG_BY_STATUS[status] ?? tintRowBg[tint];
    // Child строки развёрнутой группы — приглушаем фон и добавляем
    // левую полоску, чтобы было видно вложенность.
    const isChild = _logGroup?.role === 'child';

    return (
      <tr
        className={clsx(
          'border-t border-gray-200 align-top',
          rowBg,
          isChild && 'opacity-80 border-l-4 border-l-gray-300',
        )}
      >
        {row.getVisibleCells().map((cell) => {
          const tdClassName = cell.column.columnDef.meta?.tdClassName;

          return (
            <td
              key={cell.id}
              className={
                typeof tdClassName === 'function' ? tdClassName(row.original) : tdClassName
              }
            >
              {flexRender(cell.column.columnDef.cell, cell.getContext())}
            </td>
          );
        })}
      </tr>
    );
  },
  (prev, next) => prev.row.original === next.row.original,
);

export const TaskTable = ({
  rows,
  setStatus,
  firstSeen,
  statusSince,
  comments,
  expandedLogGroups,
  onToggleLogGroup,
  onAddComment,
  onUpdateComment,
  onRemoveComment,
  stickyHeader = false,
  stickyTop = 0,
}: Props) => {
  const [sorting, setSorting] = useState<SortingState>([]);

  const table = useReactTable({
    data: rows,
    columns: actionPlanColumns,
    state: { sorting },
    onSortingChange: setSorting,
    getRowId: (row) => row.id,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  const ctx = useMemo<ActionPlanTableCtx>(
    () => ({
      firstSeen: firstSeen ?? EMPTY_MAP,
      statusSince: statusSince ?? EMPTY_MAP,
      comments: comments ?? EMPTY_MAP,
      expandedLogGroups: expandedLogGroups ?? EMPTY_SET,
      toggleLogGroup: onToggleLogGroup ?? NOOP_TOGGLE,
      setStatus,
      onAddComment: onAddComment ?? NOOP,
      onUpdateComment: onUpdateComment ?? NOOP,
      onRemoveComment: onRemoveComment ?? NOOP,
    }),
    [
      firstSeen,
      statusSince,
      comments,
      expandedLogGroups,
      onToggleLogGroup,
      setStatus,
      onAddComment,
      onUpdateComment,
      onRemoveComment,
    ],
  );

  return (
    <ActionPlanTableProvider value={ctx}>
      <table className="w-full table-fixed text-sm bg-white">
        <colgroup>
          {table.getAllLeafColumns().map((column) => {
            // columnDef.size — «сырое» значение из ColumnDef: если undefined,
            // не ставим width на <col>, и table-fixed отдаёт колонке остаток
            // ширины. column.getSize() здесь не подходит — он зажимает по
            // minSize (20px) и резиновая колонка коллапсирует.
            const size = column.columnDef.size;

            return <col key={column.id} style={size ? { width: size } : undefined} />;
          })}
        </colgroup>
        <thead
          className={clsx('bg-gray-100 text-xs text-gray-700', stickyHeader && 'sticky z-10')}
          style={stickyHeader ? { top: stickyTop } : undefined}
        >
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <th key={header.id} className={header.column.columnDef.meta?.thClassName}>
                  {header.isPlaceholder
                    ? null
                    : flexRender(header.column.columnDef.header, header.getContext())}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <ActionPlanTableRow key={row.id} row={row} />
          ))}
        </tbody>
      </table>
    </ActionPlanTableProvider>
  );
};
