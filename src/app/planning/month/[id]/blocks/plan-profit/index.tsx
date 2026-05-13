import type { ColumnDef } from '@tanstack/react-table';
import type { PlanningTableBlock } from '../types';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { columnHelper, getColumnSortIconState, SORT_ICON_COLUMN_WIDTH, WIDTHS } from '../utils';
import { CELL_FORMAT, type CellFormat } from '../constants';
import type { AggregateHeaderFormat } from '@/shared/ui/table/plugins/ColumnAggregateHeader';
import { ColumnSumHeader } from '@/app/planning/month/[id]/ui/ColumnSumHeader';
import clsx from 'clsx';
import {
  formatCurrencyRubNullable,
  formatFractionPercentNullable,
  formatValueOrDash,
} from '@/utils/format';
import SortIcon from '@/shared/ui/table/SortIcon';

const STYLES = {
  headerMain: clsx(
    'h-15 flex items-center justify-center font-semibold text-sm whitespace-pre-line',
    'leading-0.3',
  ),
  headerSub: clsx('h-7.5 flex items-center justify-center font-medium text-sm', 'leading-[100%]'),
  cell: clsx('w-full h-full flex items-center justify-center'),
  thBase: clsx('!bg-peach !font-sans !p-0 [&::before]:hidden', 'flex flex-col'),
  tdBase: clsx('!p-0 !text-center !font-sans !text-sm'),
} as const;

type PlanProfitFieldName = 'avgPrice' | 'buyoutPercent';

interface ProfitColumnConfig {
  id: string;
  name: string;
  fieldName: PlanProfitFieldName;
  format: CellFormat;
  aggregateFormat: Extract<AggregateHeaderFormat, 'currency' | 'fractionPercent'>;
}

const PROFIT_COLUMNS: ProfitColumnConfig[] = [
  {
    id: 'middle_bill',
    name: 'Средний чек',
    fieldName: 'avgPrice',
    format: CELL_FORMAT.RUB,
    aggregateFormat: 'currency',
  },
  {
    id: 'percent_buyout',
    name: '% выкупа',
    fieldName: 'buyoutPercent',
    format: CELL_FORMAT.PERCENT,
    aggregateFormat: 'fractionPercent',
  },
];

const createProfitColumn = (config: ProfitColumnConfig) => {
  const headerBgClass = '!bg-peach';
  const headerClass = clsx(headerBgClass, STYLES.headerSub);
  const thClassName = clsx(STYLES.thBase, headerBgClass);

  return columnHelper.accessor((row: MonthlyPlanningRow) => row[config.fieldName], {
    id: config.id,
    header: ({ column, table }) => {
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
          <div className={clsx(headerClass, '!border-b !border-gray-300')}>{config.name}</div>
          <div className={clsx(headerClass, 'flex flex-row items-center')}>
            <div className="min-h-0 min-w-0 flex-1" aria-hidden />
            <ColumnSumHeader
              accessor={config.fieldName}
              format={config.aggregateFormat}
              totals={table.options.meta?.totals}
              fractionDigits={config.aggregateFormat === 'fractionPercent' ? 2 : undefined}
              className="flex min-h-0 min-w-0 shrink items-center justify-center px-1"
            />
            <div className="flex min-h-0 min-w-0 flex-1 items-center justify-end pr-0.5">
              {canSort ? <SortIcon width={14} height={14} sortState={sortState} /> : null}
            </div>
          </div>
        </div>
      );
    },
    size: WIDTHS.SM + SORT_ICON_COLUMN_WIDTH,
    meta: {
      showSortIcon: false,
      thClassName,
      tdClassName: STYLES.tdBase,
      getExportValue: (cell) => {
        const raw = cell.getValue();

        if (typeof raw !== 'number') return '';

        return config.format === CELL_FORMAT.RUB
          ? (formatCurrencyRubNullable(raw) ?? '')
          : (formatFractionPercentNullable(raw, 2) ?? '');
      },
    },
    cell: (ctx) => {
      const raw = ctx.getValue();
      const value = typeof raw === 'number' ? raw : null;
      const formattedValue =
        config.format === CELL_FORMAT.RUB
          ? formatCurrencyRubNullable(value)
          : formatFractionPercentNullable(value, 2);

      return (
        <div className={clsx('!bg-gray-100', STYLES.cell)}>
          {formatValueOrDash(value, () => formattedValue)}
        </div>
      );
    },
  });
};

const planProfitBlockColumns = PROFIT_COLUMNS.map((column) => createProfitColumn(column));

const planProfitGroupColumn = columnHelper.group({
  id: 'profit_plan_prev_30_days',
  header: 'Предыдущие 30 дней',
  meta: {
    thClassName:
      '!bg-peach [&::before]:hidden !border-b !border-gray-300 !max-h-15 !min-h-7.5 !font-sans !font-medium !text-sm !leading-[120%] !text-center !p-0',
  },
  columns: planProfitBlockColumns,
});

export const planProfitBlock: PlanningTableBlock<MonthlyPlanningRow> = {
  id: 'profit_plan',
  section: {
    id: 'profit_plan',
    label: 'План прибыль',
    barColor: 'var(--color-peach)',
    defaultExpanded: true,
    barMarginLeft: 12,
    columnIds: PROFIT_COLUMNS.map((column) => column.id),
  },
  columns: [planProfitGroupColumn] as ColumnDef<MonthlyPlanningRow>[],
};
