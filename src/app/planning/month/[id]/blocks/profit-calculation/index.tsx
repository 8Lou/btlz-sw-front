import type { ColumnDef } from '@tanstack/react-table';
import type { PlanningTableBlock } from '../types';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { columnHelper, WIDTHS } from '../utils';
import { CELL_FORMAT, type CellFormat } from '../constants';
import clsx from 'clsx';
import { formatCurrencyRubNullable, formatSignedPercentDelta } from '@/utils/format';
import PlanningCheckboxCell from '@/app/planning/month/[id]/ui/cells/PlanningCheckboxCell';
import { headerWithBreak } from '@/app/planning/month/[id]/blocks/profit-planning/lib';

const CELL_BG_POSITIVE = 'var(--color-green-100)';
const CELL_BG_NEGATIVE = 'var(--color-cell-negative)';

const STYLES = {
  headerMain: clsx(
    'h-15 flex items-center justify-center font-semibold text-sm whitespace-pre-line',
    'leading-0.3',
  ),
  headerSub: clsx('h-7.5 flex items-center justify-center font-medium text-sm', 'leading-[100%]'),
  cell: clsx('w-full h-full flex items-center justify-center'),
  thBase: clsx('!font-sans !p-0 [&::before]:hidden', 'flex flex-col'),
  tdBase: clsx('!p-0 !text-center !font-sans !text-sm'),
} as const;

type ProfitCalculationFieldName = 'profitBeforeDrr' | 'profitWithDrr';

interface ProfitColumnConfig {
  id: string;
  name: string;
  sum: string;
  fieldName: ProfitCalculationFieldName;
  format: CellFormat;
}

const PROFIT_COLUMNS: ProfitColumnConfig[] = [
  {
    id: 'buyout_before_drr',
    name: 'Прибыль до ДРР',
    sum: '10 ₽',
    fieldName: 'profitBeforeDrr',
    format: CELL_FORMAT.RUB,
  },
  {
    id: 'buyout_after_drr',
    name: 'Прибыль с ДРР',
    sum: '10 ₽',
    fieldName: 'profitWithDrr',
    format: CELL_FORMAT.RUB,
  },
];

const createProfitColumn = (config: ProfitColumnConfig) => {
  const headerBgClass = '!bg-green-100';
  const headerClass = clsx(headerBgClass, STYLES.headerSub);
  const hasRightBorder = config.id === 'buyout_after_drr';
  const thClassName = clsx(
    STYLES.thBase,
    headerBgClass,
    hasRightBorder && '!border-r !border-r-gray-300',
  );

  return columnHelper.accessor((row: MonthlyPlanningRow) => row[config.fieldName], {
    id: config.id,
    header: () => (
      <div className="flex flex-col h-full w-full">
        <div className={clsx(headerClass, '!border-b !border-gray-300')}>{config.name}</div>
        <div className={clsx(headerClass, '!border-gray')}>{config.sum}</div>
      </div>
    ),
    size: WIDTHS.SM,
    enableSorting: false,
    meta: {
      thClassName,
      tdClassName: clsx(STYLES.tdBase, hasRightBorder && '!border-r !border-r-gray-300'),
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
          className={clsx(STYLES.cell, hasRightBorder && 'border-r border-r-gray-300')}
          style={backgroundColor ? { backgroundColor } : undefined}
        >
          {displayValue}
        </div>
      );
    },
  });
};

const AGREED_COLUMN_ID = 'profit_calculation_agreed';

const agreedColumn = columnHelper.display({
  id: AGREED_COLUMN_ID,
  header: () => (
    <div className={clsx('!font-sans !p-0 flex flex-col h-full w-full', STYLES.headerSub)}>
      <div className={clsx('h-full flex items-center justify-center')}>
        {headerWithBreak('Согла', 'сован')()}
      </div>
    </div>
  ),
  size: WIDTHS.XXSM,
  enableSorting: false,
  meta: {
    thClassName: clsx(
      STYLES.thBase,
      '!bg-lavender !border-l-0 !border-t-0 !border-b !border-r border-gray-60',
    ),
    tdClassName: clsx(
      STYLES.tdBase,
      'bg-color-background! border-l-0! border-t-0! border-b! border-b-gray-200! border-r! border-r-gray-60',
    ),
    disableCellSelection: true,
    disableMouseCellSelection: true,
    headerLabel: 'План прибыли согласован',
  },
  cell: (ctx) => <PlanningCheckboxCell row={ctx.row} field="isAgreed" />,
});

const profitCalculationGroupColumn = columnHelper.group({
  id: 'profit_calculation_prev_30_days',
  header: 'Расчет прибыли',
  meta: {
    thClassName: clsx(
      '!bg-green-100 [&::before]:hidden !border-b !border-gray-300',
      '!max-h-15 !min-h-7.5 !font-sans !font-medium !text-sm !leading-[120%] !text-center !p-0',
      '!border-r !border-r-gray-300',
    ),
  },
  columns: PROFIT_COLUMNS.map((column) => createProfitColumn(column)),
});

export const profitCalculationBlock: PlanningTableBlock<MonthlyPlanningRow> = {
  id: 'profit_calculation',
  columns: [profitCalculationGroupColumn, agreedColumn] as ColumnDef<MonthlyPlanningRow>[],
};
