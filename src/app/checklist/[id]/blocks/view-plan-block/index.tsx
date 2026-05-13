import type { ColumnDef } from '@tanstack/react-table';
import clsx from 'clsx';
import {
  formatCurrencyRubNullable,
  formatNumber,
  formatPercent,
  formatValueOrDash,
} from '@/utils/format';
import { columnHelper } from '@/app/checklist/[id]/columns/utils';
import type { ChecklistRow } from '@/app/checklist/[id]/model/ChecklistRow';
import type { ChecklistTableBlock } from '@/app/checklist/[id]/blocks/types';

export const VIEW_PLAN_SECTION_BACKGROUND = 'var(--color-yellow-150)';
const VIEW_PLAN_HEADER_BG_CLASS = '!bg-yellow-150';
const VIEW_PLAN_CELL_BG_CLASS = '!bg-white';

const STYLES = {
  headerTitleBand: clsx(
    'flex min-h-0 h-full flex-1 items-center justify-center font-medium text-sm leading-[100%]',
  ),
  thBase:
    'font-sans! p-0! [&::before]:hidden !overflow-visible flex min-h-0! h-full! flex-col border-b-1! border-b-gray-600!',
  tdBase: 'h-10! p-0! text-center! font-sans! text-sm!',
  cell: 'w-full h-full flex items-center justify-center',
} as const;

/**
 * TODO: `profit_plan` / `profit_plan_complete_perc` пока без бэка (см. модель).
 * TODO: условное форматирование ячеек блока не реализовано: нет всех полей ответа API, от которых зависит расчёт.
 */
const COL_PLAN = 'profit_plan' as const;
const COL_COMPLETE_PERC = 'profit_plan_complete_perc' as const;

const renderHeaderTitle = (title: string) => (
  <div className={STYLES.cell}>
    <span className="whitespace-pre-line text-center pl-1">{title}</span>
  </div>
);

const profitPlanColumn = columnHelper.accessor((row: ChecklistRow) => row.profit_plan, {
  id: COL_PLAN,
  header: () => (
    <div className="relative flex min-h-0 h-full w-full flex-col" data-column-id={COL_PLAN}>
      <div className={clsx(VIEW_PLAN_HEADER_BG_CLASS, STYLES.headerTitleBand)}>
        {renderHeaderTitle('Прибыль План')}
      </div>
    </div>
  ),
  size: 100,
  enableSorting: false,
  meta: {
    thClassName: clsx(STYLES.thBase, VIEW_PLAN_HEADER_BG_CLASS),
    tdClassName: clsx(STYLES.tdBase, VIEW_PLAN_CELL_BG_CLASS),
    tooltipText:
      'План по прибыли, который вы выставляете во вкладке "План месяц", разбитый по дням.\n' +
      '\n' +
      'Красный - план не выполнен\n' +
      'Зелёный - план выполнен\n',
    showSortIcon: false,
    getExportValue: (cell) => {
      const raw = cell.getValue();

      return typeof raw === 'number' ? (formatNumber(raw) ?? '') : '';
    },
  },
  cell: (ctx) => {
    const raw = ctx.getValue();
    const text = formatValueOrDash(
      typeof raw === 'number' && Number.isFinite(raw) ? raw : null,
      (v) => formatCurrencyRubNullable(v) ?? '',
    );

    return <div className={clsx(VIEW_PLAN_CELL_BG_CLASS, STYLES.cell)}>{text}</div>;
  },
});

const profitPlanCompletePercColumn = columnHelper.accessor(
  (row: ChecklistRow) => row.profit_plan_complete_perc,
  {
    id: COL_COMPLETE_PERC,
    header: () => (
      <div
        className="relative flex min-h-0 h-full w-full flex-col"
        data-column-id={COL_COMPLETE_PERC}
      >
        <div className={clsx(VIEW_PLAN_HEADER_BG_CLASS, STYLES.headerTitleBand)}>
          {renderHeaderTitle('Выполн\nено')}
        </div>
      </div>
    ),
    size: 80,
    enableSorting: false,
    meta: {
      thClassName: clsx(STYLES.thBase, VIEW_PLAN_HEADER_BG_CLASS, '!border-l-1'),
      tdClassName: clsx(STYLES.tdBase, VIEW_PLAN_CELL_BG_CLASS, '!border-l-1'),
      tooltipText:
        '% выполнения плана по дням\n' +
        '\n' +
        'Красный - план не выполнен\n' +
        'Зелёный - план выполнен\n',
      showSortIcon: false,
      getExportValue: (cell) => {
        const raw = cell.getValue();

        return typeof raw === 'number' ? formatPercent(raw) : '';
      },
    },
    cell: (ctx) => {
      const raw = ctx.getValue();
      const text = formatValueOrDash(
        typeof raw === 'number' && Number.isFinite(raw) ? raw : null,
        (v) => formatPercent(v),
      );

      return <div className={clsx(VIEW_PLAN_CELL_BG_CLASS, STYLES.cell)}>{text}</div>;
    },
  },
);

export const viewPlanBlock: ChecklistTableBlock<ChecklistRow> = {
  id: 'view_plan',
  section: {
    id: 'view_plan_section',
    label: 'Показать план',
    barColor: VIEW_PLAN_SECTION_BACKGROUND,
    defaultExpanded: true,
    barMarginLeft: 0,
    columnIds: [COL_PLAN, COL_COMPLETE_PERC],
  },
  columns: [profitPlanColumn, profitPlanCompletePercColumn] as ColumnDef<ChecklistRow>[],
};
