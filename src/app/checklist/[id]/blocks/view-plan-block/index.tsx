import type { ColumnDef, TableMeta } from '@tanstack/react-table';
import clsx from 'clsx';
import {
  formatCurrencyRub,
  formatCurrencyRubNullable,
  formatNumber,
  formatPercent,
} from '@/utils/format';
import { columnHelper } from '@/app/checklist/[id]/columns/utils';
import type { ChecklistRow } from '@/app/checklist/[id]/model/ChecklistRow';
import type { ChecklistSummary } from '@/app/checklist/[id]/model/checklist.types';
import SortIcon from '@/shared/ui/table/SortIcon';
import type { ChecklistTableBlock } from '@/app/checklist/[id]/blocks/types';

const STYLES = {
  headerTitleBand: clsx(
    'flex-2 min-h-0 min-w-0 flex items-center justify-center font-medium text-sm leading-[100%]',
  ),
  headerSummaryBand: clsx('flex-1 min-h-0 min-w-0 flex items-center justify-center text-sm'),
  thBase:
    'font-sans! p-0! [&::before]:hidden !overflow-visible flex min-h-0! h-full! flex-col border-l! border-l-gray-600!',
  tdBase: 'h-10! p-0! text-center! font-sans! text-sm!',
  cell: 'w-full h-full flex items-center justify-center',
} as const;

const HEADER_SUB_BG = '!bg-yellow-50';

// TODO: оба поля на данный момент отсутствуют на бэке, но уже заложены в модель данных
const COL_PLAN = 'profit_plan' as const;
const COL_COMPLETE_PERC = 'profit_plan_complete_perc' as const;

const getChecklistSummary = (
  tableMeta: (TableMeta<ChecklistRow> & { checklistSummary?: ChecklistSummary }) | undefined,
): ChecklistSummary | undefined => tableMeta?.checklistSummary;

const renderSortableHeaderTitle = (title: string, sortState: 'asc' | 'desc' | 'none') => (
  <div className={STYLES.cell}>
    <span className="pl-1">{title}</span>
    <span className="pl-1">
      <SortIcon width={14} height={14} sortState={sortState} />
    </span>
  </div>
);

const profitPlanColumn = columnHelper.accessor((row: ChecklistRow) => row.profit_plan, {
  id: COL_PLAN,
  header: (ctx) => (
    <div className="relative flex min-h-0 h-full w-full flex-col" data-column-id={COL_PLAN}>
      <div className={clsx(HEADER_SUB_BG, STYLES.headerTitleBand, 'border-b! border-gray-300!')}>
        {renderSortableHeaderTitle('Прибыль План', ctx.column.getIsSorted() || 'none')}
      </div>
      <div className={clsx(HEADER_SUB_BG, STYLES.headerSummaryBand)}>
        <div className="w-full text-center">
          {formatCurrencyRub(getChecklistSummary(ctx.table.options.meta)?.profit_plan)}
        </div>
      </div>
    </div>
  ),
  size: 100,
  enableSorting: true,
  meta: {
    thClassName: clsx(STYLES.thBase, HEADER_SUB_BG),
    tdClassName: STYLES.tdBase,
    tooltipText: 'Прибыль План',
    showSortIcon: false,
    getExportValue: (cell) => {
      const raw = cell.getValue();
      return typeof raw === 'number' ? (formatNumber(raw) ?? '') : '';
    },
  },
  cell: (ctx) => {
    const raw = ctx.getValue();
    const text =
      typeof raw === 'number' && Number.isFinite(raw)
        ? (formatCurrencyRubNullable(raw) ?? '')
        : '—';
    return <div className={clsx('!bg-gray-light', STYLES.cell)}>{text}</div>;
  },
});

const profitPlanCompletePercColumn = columnHelper.accessor(
  (row: ChecklistRow) => row.profit_plan_complete_perc,
  {
    id: COL_COMPLETE_PERC,
    header: (ctx) => (
      <div
        className="relative flex min-h-0 h-full w-full flex-col"
        data-column-id={COL_COMPLETE_PERC}
      >
        <div className={clsx(HEADER_SUB_BG, STYLES.headerTitleBand, 'border-b! border-gray-300!')}>
          {renderSortableHeaderTitle('Выполнено', ctx.column.getIsSorted() || 'none')}
        </div>
        <div className={clsx(HEADER_SUB_BG, STYLES.headerSummaryBand)}>
          <div className="w-full text-center">
            {formatPercent(getChecklistSummary(ctx.table.options.meta)?.profit_plan_complete_perc)}
          </div>
        </div>
      </div>
    ),
    size: 100,
    enableSorting: true,
    meta: {
      thClassName: clsx(STYLES.thBase, HEADER_SUB_BG, '!border-l-0'),
      tdClassName: clsx(STYLES.tdBase, '!border-l-0'),
      tooltipText: 'Выполнено',
      showSortIcon: false,
      getExportValue: (cell) => {
        const raw = cell.getValue();
        return typeof raw === 'number' ? formatPercent(raw) : '';
      },
    },
    cell: (ctx) => {
      const raw = ctx.getValue();
      const text = typeof raw === 'number' && Number.isFinite(raw) ? formatPercent(raw) : '—';
      return <div className={clsx('!bg-gray-light', STYLES.cell)}>{text}</div>;
    },
  },
);

export const viewPlanBlock: ChecklistTableBlock<ChecklistRow> = {
  id: 'view_plan',
  section: {
    id: 'view_plan_section',
    label: 'Позиции в поиске',
    barColor: 'var(--color-yellow-150)',
    defaultExpanded: true,
    barMarginLeft: 0,
    barHeaderHeight: 105,
    columnIds: [COL_PLAN, COL_COMPLETE_PERC],
  },
  columns: [profitPlanColumn, profitPlanCompletePercColumn] as ColumnDef<ChecklistRow>[],
};
