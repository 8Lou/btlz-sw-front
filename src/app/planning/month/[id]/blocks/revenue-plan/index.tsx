import type { Column, ColumnDef } from '@tanstack/react-table';
import type { ReactNode } from 'react';
import clsx from 'clsx';
import type { PlanningTableBlock } from '../types';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { columnHelper, getColumnSortIconState, SORT_ICON_COLUMN_WIDTH, WIDTHS } from '../utils';
import { CENTER_CELL_CLASS } from '../constants';
import {
  formatCurrencyRubNullable,
  formatFractionPercentNullable,
  formatNumberNullable,
} from '@/utils/format';
import SortIcon from '@/shared/ui/table/SortIcon';
import {
  ColumnSumHeader,
  type ColumnSumAccessor,
} from '@/app/planning/month/[id]/ui/ColumnSumHeader';

const STYLES = {
  headerSub: clsx('h-7.5 flex items-center justify-center font-medium text-sm', 'leading-[100%]'),
  thBase: clsx('!bg-peach !font-sans !p-0 [&::before]:hidden', 'flex flex-col'),
  tdBase: clsx('flex items-center justify-center', 'bg-gray-100'),
} as const;

const groupThClassName =
  '!bg-peach [&::before]:hidden !border-b !border-gray-300 !max-h-15 !min-h-7.5 !font-sans !font-medium !text-sm !leading-[120%] !text-center !p-0';

const pairSeparatorBorder = 'border-r border-r-gray-600';
const blockEndBorder = 'border-r-1 border-r-gray-600';

type RevenueFormat = 'rub' | 'number' | 'percent';

interface RevenueLeafConfig {
  id: string;
  fieldName: keyof MonthlyPlanningRow;
  format: RevenueFormat;
  name: ReactNode;
  exportLabel: string;
  withRightBorder?: boolean;
  withBlockEndBorder?: boolean;
  /** Скрыть итог в шапке — заголовок будет одной объединённой ячейкой с названием. */
  hideTotal?: boolean;
}

const LEAF_CONFIGS: RevenueLeafConfig[] = [
  {
    id: 'revenue_days_in_stock',
    fieldName: 'daysInStock',
    format: 'number',
    name: 'Дней в\nналичии',
    exportLabel: 'Дней в наличии',
    hideTotal: true,
  },
  {
    id: 'revenue_orders_sum',
    fieldName: 'checklistOrdersSum',
    format: 'rub',
    name: 'Заказы, ₽',
    exportLabel: 'Сумма заказов',
  },
  {
    id: 'revenue_orders_count',
    fieldName: 'checklistOrdersCount',
    format: 'number',
    name: 'Заказы, шт',
    exportLabel: 'Кол-во заказов',
    withRightBorder: true,
  },
  {
    id: 'revenue_buyouts_sum',
    fieldName: 'checklistBuyoutsSum',
    format: 'rub',
    name: 'Выкупы, ₽',
    exportLabel: 'Сумма выкупов',
  },
  {
    id: 'revenue_buyouts_count',
    fieldName: 'checklistBuyoutsCount',
    format: 'number',
    name: 'Выкупы, шт',
    exportLabel: 'Кол-во выкупов',
    withRightBorder: true,
  },
  {
    id: 'revenue_orders_ext_pct',
    fieldName: 'ordersExtPerc',
    format: 'percent',
    name: '% заказов с внешки',
    exportLabel: '% заказов с внешки',
  },
  {
    id: 'revenue_orders_without_external',
    fieldName: 'ordersWithoutExternal',
    format: 'rub',
    name: 'Заказов без внешки',
    exportLabel: 'Заказов без внешки',
    withBlockEndBorder: true,
  },
];

const FORMAT_TO_AGGREGATE: Record<RevenueFormat, 'currency' | 'number' | 'fractionPercent'> = {
  rub: 'currency',
  number: 'number',
  percent: 'fractionPercent',
};

function renderTotalsHeader(config: RevenueLeafConfig) {
  // eslint-disable-next-line react/display-name
  return ({ column }: { column: Column<MonthlyPlanningRow, unknown> }) => {
    const sortState = getColumnSortIconState(column);
    const canSort = column.getCanSort();
    const sortHandler = column.getToggleSortingHandler();
    const headerClass = clsx('!bg-peach', STYLES.headerSub);

    if (config.hideTotal) {
      return (
        <div
          className={clsx(
            '!bg-peach',
            'flex h-full w-full items-center justify-center whitespace-pre-line text-center',
            'font-medium text-sm leading-[120%] px-1',
            canSort && 'cursor-pointer',
          )}
          onClick={canSort ? sortHandler : undefined}
          role={canSort ? 'button' : undefined}
          tabIndex={canSort ? 0 : undefined}
        >
          <div className="min-h-0 min-w-0 flex-1" aria-hidden />
          <div className="flex min-h-0 min-w-0 shrink items-center justify-center">
            {config.name}
          </div>
          <div className="flex min-h-0 min-w-0 flex-1 items-center justify-end pr-0.5">
            {canSort ? <SortIcon width={14} height={14} sortState={sortState} /> : null}
          </div>
        </div>
      );
    }

    return (
      <div
        className={clsx('flex flex-col h-full w-full', canSort && 'cursor-pointer')}
        onClick={canSort ? sortHandler : undefined}
        role={canSort ? 'button' : undefined}
        tabIndex={canSort ? 0 : undefined}
      >
        <div className={clsx(headerClass, '!border-b !border-gray-300')}>{config.name}</div>
        <div className={clsx(headerClass, 'flex flex-row items-center')}>
          <div className="min-h-0 min-w-0 flex-1" aria-hidden />
          <div className="flex min-h-0 min-w-0 shrink items-center justify-center px-1">
            <ColumnSumHeader
              accessor={config.fieldName as ColumnSumAccessor}
              format={FORMAT_TO_AGGREGATE[config.format]}
              fractionDigits={config.format === 'percent' ? 2 : undefined}
            />
          </div>
          <div className="flex min-h-0 min-w-0 flex-1 items-center justify-end pr-0.5">
            {canSort ? <SortIcon width={14} height={14} sortState={sortState} /> : null}
          </div>
        </div>
      </div>
    );
  };
}

function formatCellValue(value: unknown, format: RevenueFormat): string {
  const num = typeof value === 'number' ? value : null;
  switch (format) {
    case 'rub':
      return formatCurrencyRubNullable(num) ?? '';
    case 'percent':
      return formatFractionPercentNullable(num) ?? '';
    case 'number':
      return formatNumberNullable(num) ?? '';
  }
}

const revenuePlanLeafColumns = LEAF_CONFIGS.map((config) =>
  columnHelper.accessor(config.fieldName as 'daysInStock', {
    id: config.id,
    header: renderTotalsHeader(config),
    size:
      config.format === 'rub'
        ? WIDTHS.SM + SORT_ICON_COLUMN_WIDTH
        : WIDTHS.XSM + SORT_ICON_COLUMN_WIDTH,
    meta: {
      showSortIcon: false,
      thClassName: clsx(
        STYLES.thBase,
        config.withRightBorder && pairSeparatorBorder,
        config.withBlockEndBorder && blockEndBorder,
      ),
      tdClassName: clsx(
        STYLES.tdBase,
        config.withRightBorder && pairSeparatorBorder,
        config.withBlockEndBorder && blockEndBorder,
      ),
      headerLabel: config.exportLabel,
      getExportValue: (cell) => formatCellValue(cell.getValue(), config.format),
    },
    cell: ({ getValue }) => (
      <span className={CENTER_CELL_CLASS}>{formatCellValue(getValue(), config.format)}</span>
    ),
  }),
);

const revenuePlanGroupColumn = columnHelper.group({
  id: 'revenue_prev_30_days',
  header: 'Предыдущие 30 дней',
  meta: {
    thClassName: groupThClassName,
  },
  columns: revenuePlanLeafColumns,
});

const revenuePlanColumnIds = [
  'revenue_days_in_stock',
  'revenue_orders_sum',
  'revenue_orders_count',
  'revenue_buyouts_sum',
  'revenue_buyouts_count',
  'revenue_orders_ext_pct',
  'revenue_orders_without_external',
];

export const revenuePlanBlock: PlanningTableBlock<MonthlyPlanningRow> = {
  id: 'revenue_plan',
  section: {
    id: 'revenue_plan',
    label: 'План продаж',
    barColor: 'var(--color-peach)',
    defaultExpanded: true,
    barMarginLeft: 12,
    columnIds: revenuePlanColumnIds,
  },
  columns: [revenuePlanGroupColumn] as ColumnDef<MonthlyPlanningRow>[],
};
