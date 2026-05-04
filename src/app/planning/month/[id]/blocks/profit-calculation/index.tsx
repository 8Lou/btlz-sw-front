import type { Column, ColumnDef, Table } from '@tanstack/react-table';
import type { PlanningTableBlock } from '../types';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import type { MonthlyPlanningTotals } from '../../model/MonthlyPlanningTotals';
import { columnHelper, getColumnSortIconState, SORT_ICON_COLUMN_WIDTH, WIDTHS } from '../utils';
import { CELL_FORMAT, type CellFormat } from '../constants';
import clsx from 'clsx';
import {
  formatCurrencyRub,
  formatCurrencyRubNullable,
  formatSignedPercentDelta,
} from '@/utils/format';
import PlanningCheckboxCell from '@/app/planning/month/[id]/ui/cells/PlanningCheckboxCell';
import { headerWithBreak } from '@/app/planning/month/[id]/blocks/profit-planning/lib';
import { PlanningTwoRowSortHeader } from '@/app/planning/month/[id]/ui/PlanningTwoRowSortHeader';

const CELL_BG_POSITIVE = 'var(--color-green-100)';
const CELL_BG_NEGATIVE = 'var(--color-cell-negative)';

const STYLES = {
  headerMain: clsx(
    'h-15 flex items-center justify-center font-semibold text-sm whitespace-pre-line',
    'leading-0.3',
  ),
  headerSub: clsx('h-7.5 flex items-center justify-center font-medium text-sm', 'leading-[100%]'),
  cell: clsx('w-full h-full flex items-center justify-center'),
  thBase: clsx('!font-sans !p-0 [&::before]:hidden', 'flex min-h-0 w-full flex-col !items-stretch'),
  tdBase: clsx('!p-0 !text-center !font-sans !text-sm'),
} as const;

type ProfitCalculationFieldName = 'profitBeforeDrr' | 'profitWithDrr';

interface ProfitColumnConfig {
  id: string;
  name: string;
  fieldName: ProfitCalculationFieldName;
  format: CellFormat;
}

const PROFIT_COLUMNS: ProfitColumnConfig[] = [
  {
    id: 'buyout_before_drr',
    name: 'Прибыль до\nДРР',
    fieldName: 'profitBeforeDrr',
    format: CELL_FORMAT.RUB,
  },
  {
    id: 'buyout_after_drr',
    name: 'Прибыль с\nДРР',
    fieldName: 'profitWithDrr',
    format: CELL_FORMAT.RUB,
  },
];

const ProfitColumnHeader = ({
  config,
  column,
  table,
}: {
  config: ProfitColumnConfig;
  column: Column<MonthlyPlanningRow, unknown>;
  table: Table<MonthlyPlanningRow>;
}) => {
  const headerBgClass = '!bg-green-100';
  const titleClass = clsx(headerBgClass, STYLES.headerMain);
  const subClass = clsx(headerBgClass, STYLES.headerSub);
  const sortState = getColumnSortIconState(column);
  const canSort = column.getCanSort();
  const totalKey = config.fieldName as keyof MonthlyPlanningTotals;
  const totalRaw = table.options.meta?.totals?.[totalKey];
  const totalValue = typeof totalRaw === 'number' ? totalRaw : 0;
  const isNegativeTotal = totalValue < 0;
  const subContent = (
    <span
      className={clsx(isNegativeTotal && 'rounded px-1.5 py-0.5')}
      style={isNegativeTotal ? { backgroundColor: CELL_BG_NEGATIVE } : undefined}
    >
      {formatCurrencyRub(totalValue)}
    </span>
  );
  const sortHandler = column.getToggleSortingHandler();

  return (
    <div
      className={clsx('flex h-full w-full flex-col', canSort && 'cursor-pointer')}
      onClick={canSort ? sortHandler : undefined}
      role={canSort ? 'button' : undefined}
      tabIndex={canSort ? 0 : undefined}
    >
      <PlanningTwoRowSortHeader
        title={config.name}
        titleClassName={clsx(titleClass, '!border-b !border-b-gray-300')}
        subRowClassName={subClass}
        subContent={subContent}
        canSort={canSort}
        sortState={sortState}
      />
    </div>
  );
};

const createProfitColumn = (config: ProfitColumnConfig) => {
  const headerBgClass = '!bg-green-100';
  const thClassName = clsx(STYLES.thBase, headerBgClass, '!border-r !border-r-gray-300');

  return columnHelper.accessor((row: MonthlyPlanningRow) => row[config.fieldName], {
    id: config.id,
    header: ({ column, table }) => (
      <ProfitColumnHeader config={config} column={column} table={table} />
    ),
    size: WIDTHS.SM + SORT_ICON_COLUMN_WIDTH,
    meta: {
      showSortIcon: false,
      headerCellStretch: true,
      spanAllRows: true,
      thClassName,
      tdClassName: clsx(STYLES.tdBase, '!border-r !border-r-gray-300'),
      getExportValue: (cell) => {
        const raw = cell.getValue();
        const value = typeof raw === 'number' ? raw : null;
        const absValue = value == null ? null : Math.abs(value);
        const formatted =
          config.format === CELL_FORMAT.RUB
            ? formatCurrencyRubNullable(absValue)
            : formatSignedPercentDelta(absValue, 1);
        if (formatted == null) return '';
        return value != null && value < 0 ? `-${formatted}` : formatted;
      },
    },
    cell: (ctx) => {
      const raw = ctx.getValue();
      const value = typeof raw === 'number' ? raw : null;
      const absValue = value == null ? null : Math.abs(value);
      const formattedValue =
        config.format === CELL_FORMAT.RUB
          ? formatCurrencyRubNullable(absValue)
          : formatSignedPercentDelta(absValue, 1);
      const displayValue = value != null && value < 0 ? `-${formattedValue}` : formattedValue;
      const backgroundColor =
        value != null && value > 0
          ? CELL_BG_POSITIVE
          : value != null && value < 0
            ? CELL_BG_NEGATIVE
            : undefined;

      return (
        <div
          className={clsx(STYLES.cell, 'border-r border-r-gray-300')}
          style={backgroundColor ? { backgroundColor } : undefined}
        >
          {displayValue}
        </div>
      );
    },
  });
};

const AGREED_COLUMN_ID = 'profit_calculation_agreed';

const agreedColumn = columnHelper.accessor((row) => row.isAgreed, {
  id: AGREED_COLUMN_ID,
  header: () => (
    <div className={clsx('!font-sans !p-0 flex flex-col h-full w-full', STYLES.headerSub)}>
      <div className={clsx('h-full flex items-center justify-center')}>
        {headerWithBreak('Согла', 'сован')()}
      </div>
    </div>
  ),
  size: WIDTHS.XXSM + SORT_ICON_COLUMN_WIDTH,
  meta: {
    showSortIcon: true,
    spanAllRows: true,
    thClassName: clsx(
      STYLES.thBase,
      '!bg-green-100 !border-l-0 !border-t-0 !border-b !border-r border-gray-60',
    ),
    tdClassName: clsx(
      STYLES.tdBase,
      'bg-color-background! border-l-0! border-t-0! border-r! border-r-gray-60',
    ),
    disableCellSelection: true,
    disableMouseCellSelection: true,
    headerLabel: 'План прибыли согласован',
  },
  cell: (ctx) => <PlanningCheckboxCell row={ctx.row} field="isAgreed" />,
});

export const profitCalculationBlock: PlanningTableBlock<MonthlyPlanningRow> = {
  id: 'profit_calculation',
  columns: [
    ...PROFIT_COLUMNS.map((column) => createProfitColumn(column)),
    agreedColumn,
  ] as ColumnDef<MonthlyPlanningRow>[],
};
