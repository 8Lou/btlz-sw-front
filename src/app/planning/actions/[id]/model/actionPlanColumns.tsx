import { createColumnHelper, type Column } from '@tanstack/react-table';
import clsx from 'clsx';
import SortIcon from '@/shared/ui/table/SortIcon';
import type { ActionPlanRow } from './action-plan.types';
import { TaskProductCell } from '../ui/TaskProductCell';
import { RevenueShareCell } from '../ui/cells/RevenueShareCell';
import { CategoryCell } from '../ui/cells/CategoryCell';
import { TasksCell } from '../ui/cells/TasksCell';
import { GoalCausesCell } from '../ui/cells/GoalCausesCell';
import { PotentialCell } from '../ui/cells/PotentialCell';
import { CommentsCellConnected } from '../ui/cells/CommentsCellConnected';

const columnHelper = createColumnHelper<ActionPlanRow>();

const thBase = 'px-3 py-2 text-left font-medium border-r border-gray-200';
const tdBase = 'px-3 py-2 text-gray-900 border-r border-gray-200';

function sortIconState(column: Column<ActionPlanRow, unknown>): 'none' | 'asc' | 'desc' {
  const raw = column.getIsSorted();

  return raw === 'asc' || raw === 'desc' ? raw : 'none';
}

interface SortHeaderProps {
  column: Column<ActionPlanRow, unknown>;
  label: string;
  align?: 'left' | 'right';
}

const SortHeader = ({ column, label, align = 'left' }: SortHeaderProps) => {
  const state = sortIconState(column);

  return (
    <button
      type="button"
      onClick={column.getToggleSortingHandler()}
      className={clsx(
        'flex w-full items-center gap-1 hover:text-gray-900',
        state !== 'none' ? 'text-gray-900' : 'text-gray-700',
        align === 'right' && 'justify-end',
      )}
    >
      <span>{label}</span>
      <SortIcon width={14} height={14} sortState={state} />
    </button>
  );
};

// Декларативное описание колонок «Плана действий» (CODE_STYLE: ColumnDef +
// react-table вместо ручного <thead>/<tbody>). Ширины — в meta.thStyles,
// сортировка — только по доле в обороте и потенциалу.
export const actionPlanColumns = [
  columnHelper.display({
    id: 'product',
    header: 'Товар',
    size: 120,
    meta: { thClassName: thBase, tdClassName: '!p-0 border-r border-gray-200' },
    cell: ({ row }) => (
      <TaskProductCell
        productImageUrl={row.original.productImageUrl}
        productTitle={row.original.productTitle}
        nmId={row.original.nmId}
        vendorCode={row.original.vendorCode}
        abcCategory={row.original.abcCategory}
        stocksUnits={row.original.stocksUnits}
        stocksRub={row.original.stocksRub}
      />
    ),
  }),
  columnHelper.accessor('revenueShare', {
    id: 'revenueShare',
    header: ({ column }) => <SortHeader column={column} label="Доля" />,
    size: 50,
    enableSorting: true,
    meta: { thClassName: thBase, tdClassName: clsx(tdBase, 'tabular-nums') },
    cell: ({ row }) => <RevenueShareCell row={row.original} />,
  }),
  columnHelper.display({
    id: 'category',
    header: 'Категория',
    size: 50,
    meta: { thClassName: thBase, tdClassName: tdBase },
    cell: ({ row }) => <CategoryCell row={row.original} />,
  }),
  columnHelper.display({
    id: 'tasks',
    header: 'Задачи',
    size: 80,
    meta: { thClassName: thBase, tdClassName: tdBase },
    cell: ({ row }) => <TasksCell row={row.original} />,
  }),
  columnHelper.display({
    id: 'goalCauses',
    header: 'Цель и причины',
    // Без size → в <colgroup> рендерим <col> без width, table-fixed отдаёт
    // ей остаток ширины (см. TaskTable: смотрим columnDef.size, а не
    // getSize(), который зажимает по minSize).
    meta: { thClassName: thBase, tdClassName: tdBase },
    cell: ({ row }) => <GoalCausesCell row={row.original} />,
  }),
  columnHelper.accessor('profitPotential', {
    id: 'profitPotential',
    header: ({ column }) => <SortHeader column={column} label="Потенциал" align="right" />,
    size: 50,
    enableSorting: true,
    sortUndefined: 'last',
    meta: {
      thClassName: clsx(thBase, 'text-right'),
      tdClassName: clsx('px-3 py-2 text-right border-r border-gray-200'),
    },
    cell: ({ row }) => <PotentialCell row={row.original} />,
  }),
  columnHelper.display({
    id: 'comments',
    header: 'Комментарий',
    size: 100,
    meta: { thClassName: 'px-3 py-2 text-left font-medium', tdClassName: 'px-2 py-1.5 align-top' },
    cell: ({ row }) => <CommentsCellConnected row={row.original} />,
  }),
];
