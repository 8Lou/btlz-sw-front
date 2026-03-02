import type { ColumnDef } from '@tanstack/react-table';
import type { PlanningTableBlock } from '../types';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { columnHelper, WIDTHS } from '../utils';
import clsx from 'clsx';
import { formatCurrencyRub, formatPercentDynamic } from '@/utils/format';
import { getMockPlanningValue } from '@/app/planning/month/mocks/getMockPlanningValue';
import ProfitCalculationAgreedCell from '../../ui/cells/ProfitCalculationAgreedCell';
import { headerWithBreak } from '@/app/planning/month/[id]/blocks/profit-planning/lib';

const CELL_BG_POSITIVE = 'var(--color-green-100)';
const CELL_BG_NEGATIVE = '#F4CCCC';

const STYLES = {
  headerMain:
    'h-15 flex items-center justify-center font-semibold text-sm whitespace-pre-line leading-0.3',
  headerSub: 'h-7.5 flex items-center justify-center font-medium text-sm leading-[100%]',
  cell: 'w-full h-full flex items-center justify-center',
  thBase: '!font-sans !p-0 [&::before]:hidden flex flex-col',
  tdBase: '!p-0 !text-center !font-sans !text-sm',
} as const;

type ProfitCalculationFieldName =
  | 'buyout_before_drr'
  | 'buyout_after_drr';

interface ProfitColumnConfig {
  id: string;
  name: string;
  sum: string;
  fieldName: ProfitCalculationFieldName;
  format: 'rub' | 'percent';
}

const PROFIT_COLUMNS: ProfitColumnConfig[] = [
  {
    id: 'buyout_before_drr',
    name: 'Прибыль до ДРР',
    sum: '10 ₽',
    fieldName: 'buyout_before_drr',
    format: 'rub',
  },
  {
    id: 'buyout_after_drr',
    name: 'Прибыль с ДРР',
    sum: '10 ₽',
    fieldName: 'buyout_after_drr',
    format: 'rub',
  },
];

const createProfitColumn = (config: ProfitColumnConfig) => {
  const headerBgClass = '!bg-green-100';
  const headerClass = `${headerBgClass} ${STYLES.headerSub}`;
  const thClassName = `${STYLES.thBase} ${headerBgClass}`;

  return columnHelper.accessor(
    (row: MonthlyPlanningRow) => {
      const raw = row[config.fieldName];
      return raw ?? getMockPlanningValue(config.id, row.nm_id);
    },
    {
      id: config.id,
      header: () => (
        <div className="flex flex-col h-full w-full">
          <div className={clsx(headerClass, '!border-b !border-gray-300')}>
            {config.name}
          </div>
          <div className={clsx(headerClass, '!border-b !border-gray')}>
            {config.sum}
          </div>
        </div>
      ),
      size: WIDTHS.SM,
      enableSorting: false,
      meta: {
        thClassName,
        tdClassName: STYLES.tdBase,
      },
      cell: (ctx) => {
        const value = (ctx.getValue() as number | null) ?? 0;
        const formattedValue =
          config.format === 'rub'
            ? formatCurrencyRub(Math.abs(value))
            : formatPercentDynamic(Math.abs(value), 1);
        const displayValue = value < 0 ? `-${formattedValue}` : formattedValue;
        const backgroundColor =
          value > 0 ? CELL_BG_POSITIVE : value < 0 ? CELL_BG_NEGATIVE : undefined;

        return (
          <div
            className={STYLES.cell}
            style={backgroundColor ? { backgroundColor } : undefined}
          >
            {displayValue}
          </div>
        );
      },
    },
  );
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
    thClassName: `${STYLES.thBase} !bg-lavender !border-l-0 !border-t-0 !border-b !border-r border-gray-60`,
    tdClassName: `${STYLES.tdBase} !border-l-0 !border-t-0 !border-b-0 !border-r border-r-gray-60`,
    disableCellSelection: true,
    headerLabel: 'План прибыли согласован',
  },
  cell: (ctx) => <ProfitCalculationAgreedCell row={ctx.row} />,
});

const profitCalculationGroupColumn = columnHelper.group({
  id: 'profit_calculation_prev_30_days',
  header: 'Расчет прибыли',
  meta: {
    thClassName:
      '!bg-green-100 [&::before]:hidden !border-b !border-gray-300 !max-h-15 !min-h-7.5 !font-sans !font-medium !text-sm !leading-[120%] !text-center !p-0',
  },
  columns: PROFIT_COLUMNS.map((column) => createProfitColumn(column)),
});

export const profitCalculationBlock: PlanningTableBlock<MonthlyPlanningRow> = {
  id: 'profit_calculation',
  columns: [profitCalculationGroupColumn, agreedColumn] as ColumnDef<MonthlyPlanningRow>[],
};
