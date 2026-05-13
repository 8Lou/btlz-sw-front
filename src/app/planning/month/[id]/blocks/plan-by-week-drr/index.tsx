import type { CellContext, ColumnDef } from '@tanstack/react-table';
import clsx from 'clsx';
import type { PlanningTableBlock } from '../types';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { columnHelper, getColumnSortIconState, SORT_ICON_COLUMN_WIDTH } from '../utils';
import { formatSignedFractionPercentDelta } from '@/utils/format';
import { useTableData } from '../../context/TableDataContext';
import SortIcon from '@/shared/ui/table/SortIcon';

const STYLES = {
  headerMain: clsx(
    'h-15 flex items-center justify-center font-medium text-sm whitespace-pre-line',
    'border-b border-gray-300 !leading-[120%]',
  ),
  headerSub: clsx('h-7.5 flex items-center justify-center font-medium text-sm'),
  cell: clsx('w-full h-full flex items-center justify-center'),
  thBase: clsx(
    ' !font-sans !p-0 [&::before]:hidden !-mt-1.5 flex flex-col',
    'border-r border-r-gray-600',
  ),
  tdBase: clsx('!p-0 !text-center !font-sans !text-sm', 'border-r border-r-gray-600'),
} as const;

/**
 * Динамика ДРР: сравниваем плановый ДРР месяца (`drrMonth`) с ДРР за предыдущие 30 дней —
 * либо `drrFromOrdersPrev`, либо `drrFromBuyoutsPrev` в зависимости от выбранного типа.
 * Возвращаем относительную разницу (current - previous) / previous как долю.
 */
function getDrrDynamicsValue(
  row: MonthlyPlanningRow,
  drrType: 'from_orders' | 'from_buyouts',
): number | null {
  const previous = drrType === 'from_orders' ? row.drrFromOrdersPrev : row.drrFromBuyoutsPrev;
  const current = row.drrMonth;

  if (typeof current !== 'number' || typeof previous !== 'number' || previous === 0) {
    return null;
  }

  return (current - previous) / previous;
}

const DrrDynamicsCell = ({ ctx }: { ctx: CellContext<MonthlyPlanningRow, number | null> }) => {
  const { filters } = useTableData();
  const drrType = filters?.drrType ?? 'from_orders';
  const value = getDrrDynamicsValue(ctx.row.original, drrType);
  const formatted = value == null ? '' : formatSignedFractionPercentDelta(value, 1);

  // Рост ДРР (>0) — плохо → красный; падение (<0) — хорошо → зелёный; 0 — без УФ.
  const bgClass =
    value == null || value === 0 ? null : value > 0 ? 'bg-cell-negative' : 'bg-green-100';

  return (
    <div className={clsx('flex h-full min-h-full w-full items-center justify-center', bgClass)}>
      {formatted}
    </div>
  );
};

const DrrDynamicsTotal = () => {
  const { filters, allProducts = [] } = useTableData();
  const drrType = filters?.drrType ?? 'from_orders';

  let total = 0;
  let count = 0;

  for (const row of allProducts) {
    const v = getDrrDynamicsValue(row, drrType);

    if (v != null && Number.isFinite(v)) {
      total += v;
      count += 1;
    }
  }

  const avg = count > 0 ? total / count : 0;

  return <>{formatSignedFractionPercentDelta(avg, 1)}</>;
};

export const planByWeekDrrBlock: PlanningTableBlock<MonthlyPlanningRow> = {
  id: 'plan_by_week_drr',
  columns: [
    columnHelper.accessor((row: MonthlyPlanningRow) => row.drrMonth ?? null, {
      id: 'plan_by_week_w6',
      header: ({ column }) => {
        const headerBgClass = '!bg-lavender';
        const headerMainClass = clsx(headerBgClass, STYLES.headerMain);
        const headerSubClass = clsx(headerBgClass, STYLES.headerSub, '!border-gray-60');
        const sortState = getColumnSortIconState(column);
        const canSort = column.getCanSort();
        const sortHandler = column.getToggleSortingHandler();

        return (
          <div
            className={clsx('flex flex-col h-full w-full', canSort && 'cursor-pointer')}
            onClick={canSort ? sortHandler : undefined}
            role={canSort ? 'button' : undefined}
            tabIndex={canSort ? 0 : undefined}
          >
            <div className={headerMainClass}>Динамика</div>
            <div className={headerSubClass}>
              <div className="flex w-full h-full">
                <div className="flex w-full flex-row items-center">
                  <div className="min-h-0 min-w-0 flex-1" aria-hidden />
                  <div className="flex min-h-0 min-w-0 shrink items-center justify-center">
                    <DrrDynamicsTotal />
                  </div>
                  <div className="flex min-h-0 min-w-0 flex-1 items-center justify-end pr-0.5">
                    {canSort ? <SortIcon width={14} height={14} sortState={sortState} /> : null}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      },
      size: 80 + SORT_ICON_COLUMN_WIDTH,
      meta: {
        showSortIcon: false,
        thClassName: clsx(STYLES.thBase, '!bg-lavender'),
        tdClassName: STYLES.tdBase,
        headerLabel: 'Динамика',
        getExportValue: (cell) => {
          // Без доступа к filters в meta используем тип «От заказов» как дефолт.
          const value = getDrrDynamicsValue(cell.row.original, 'from_orders');

          return value == null ? '' : formatSignedFractionPercentDelta(value, 1);
        },
      },
      cell: (ctx) => <DrrDynamicsCell ctx={ctx} />,
    }),
  ] as ColumnDef<MonthlyPlanningRow>[],
};
