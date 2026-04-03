import type { ReactNode } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import type { PlanningTableBlock } from '../types';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { columnHelper, WIDTHS } from '../utils';
import { CENTER_CELL_CLASS } from '../constants';
import {
  formatCurrencyRub,
  formatCurrencyRubNullable,
  formatFractionPercent,
  formatFractionPercentNullable,
} from '@/utils/format';
import clsx from 'clsx';
import InfoTooltip from '@/shared/ui/tooltip/InfoTooltip';
import PlanningCheckboxCell from '@/app/planning/month/[id]/ui/cells/PlanningCheckboxCell';

const STYLES = {
  headerMain: clsx(
    'h-15 flex items-center justify-center',
    '!font-sans !font-medium leading-[120%] text-center text-gray-900 whitespace-pre-line',
  ),
  headerSub: clsx(
    'h-7.5 flex items-center justify-center',
    '!font-sans !font-medium leading-[120%] text-center text-gray-900 !border-t-1 !border-gray-300',
  ),
  thBase: clsx('!bg-lavender !font-sans !p-0 [&::before]:hidden', 'flex flex-col'),
  tdBase: clsx('!p-0 !text-center !font-sans !text-sm', '!bg-gray-100'),
  borderRight: clsx('!border-r-1 !border-r-gray-600'),
} as const;

const factDataTdClassName = STYLES.tdBase;

const renderCurrencyCell = ({ getValue }: { getValue: () => number | null }) => (
  <span className={CENTER_CELL_CLASS}>{formatCurrencyRubNullable(getValue())}</span>
);

const renderPercentCell = ({ getValue }: { getValue: () => number | null }) => (
  <span className={CENTER_CELL_CLASS}>{formatFractionPercentNullable(getValue())}</span>
);

const getPlanCompletionFraction = (
  pct: number | null | undefined,
  profit: number | null | undefined,
  plan: number | null | undefined,
): number | null => {
  if (pct != null) {
    return pct / 100;
  }
  if (plan == null || plan <= 0) {
    return null;
  }
  return (profit ?? 0) / plan;
};

const fillBgClass = (percent: number): string => {
  if (percent < 20) return '';
  if (percent < 40) return '!bg-mint-50';
  if (percent < 60) return '!bg-mint-100';
  if (percent < 80) return '!bg-mint-200';
  return '!bg-mint-300';
};

const createFactHeader = (title: ReactNode, subValue: string) => (
  <div className="flex flex-col h-full w-full">
    <div className={clsx(STYLES.thBase, STYLES.headerMain, '!border-b !border-gray-200')}>
      {title}
    </div>
    <div className={clsx(STYLES.thBase, STYLES.headerSub)}>{subValue}</div>
  </div>
);

const factDataBlockColumns = [
  columnHelper.accessor('ordersSumFact', {
    id: 'fact_orders',
    header: ({ table }) =>
      createFactHeader('Заказы', formatCurrencyRub(table.options.meta?.totals?.ordersSumFact ?? 0)),
    size: WIDTHS.SM,
    enableSorting: false,
    meta: {
      thClassName: STYLES.thBase,
      tdClassName: factDataTdClassName,
      headerLabel: 'Заказы',
      getExportValue: (cell) => {
        const raw = cell.getValue();
        return typeof raw === 'number' ? (formatCurrencyRubNullable(raw) ?? '') : '';
      },
    },
    cell: renderCurrencyCell,
  }),
  columnHelper.accessor('advSumFact', {
    id: 'fact_spent',
    header: ({ table }) =>
      createFactHeader('Потрачено', formatCurrencyRub(table.options.meta?.totals?.advSumFact ?? 0)),
    size: WIDTHS.SM,
    enableSorting: false,
    meta: {
      thClassName: STYLES.thBase,
      tdClassName: factDataTdClassName,
      headerLabel: 'Потрачено',
      getExportValue: (cell) => {
        const raw = cell.getValue();
        return typeof raw === 'number' ? (formatCurrencyRubNullable(raw) ?? '') : '';
      },
    },
    cell: renderCurrencyCell,
  }),
  columnHelper.accessor('drrFact', {
    id: 'fact_drr',
    header: ({ table }) =>
      createFactHeader(
        'ДРР актуальный',
        formatFractionPercent(table.options.meta?.totals?.drrFact ?? 0),
      ),
    size: WIDTHS.SM,
    enableSorting: false,
    meta: {
      thClassName: clsx(STYLES.borderRight, STYLES.thBase),
      tdClassName: clsx(factDataTdClassName, STYLES.borderRight),
      headerLabel: 'ДРР актуальный',
      getExportValue: (cell) => {
        const raw = cell.getValue();
        return typeof raw === 'number' ? (formatFractionPercentNullable(raw) ?? '') : '';
      },
    },
    cell: renderPercentCell,
  }),
  columnHelper.accessor('promoTotalCostFact', {
    id: 'fact_distributions',
    header: ({ table }) =>
      createFactHeader(
        'Раздачи, р.',
        formatCurrencyRub(table.options.meta?.totals?.promoTotalCostFact ?? 0),
      ),
    size: WIDTHS.SM,
    enableSorting: false,
    meta: {
      thClassName: STYLES.thBase,
      tdClassName: factDataTdClassName,
      headerLabel: 'Раздачи, р.',
      getExportValue: (cell) => {
        const raw = cell.getValue();
        return typeof raw === 'number' ? (formatCurrencyRubNullable(raw) ?? '') : '';
      },
    },
    cell: renderCurrencyCell,
  }),
  columnHelper.accessor('ordersExtPercFact', {
    id: 'fact_orders_ext_pct',
    header: ({ table }) =>
      createFactHeader(
        '% заказов\nс внешки',
        formatFractionPercent(table.options.meta?.totals?.ordersExtPercFact ?? 0),
      ),
    size: WIDTHS.SM,
    enableSorting: false,
    meta: {
      thClassName: STYLES.thBase,
      tdClassName: factDataTdClassName,
      headerLabel: '% заказов с внешки',
      getExportValue: (cell) => {
        const raw = cell.getValue();
        return typeof raw === 'number' ? (formatFractionPercentNullable(raw) ?? '') : '';
      },
    },
    cell: renderPercentCell,
  }),
  columnHelper.accessor('ordersWithoutPromosFact', {
    id: 'fact_without_promos',
    header: ({ table }) =>
      createFactHeader(
        'без раздач\nи без\n внешки',
        formatCurrencyRub(table.options.meta?.totals?.ordersWithoutPromosFact ?? 0),
      ),
    size: WIDTHS.SM,
    enableSorting: false,
    meta: {
      thClassName: STYLES.thBase,
      tdClassName: factDataTdClassName,
      headerLabel: 'без раздач и без внешки',
      getExportValue: (cell) => {
        const raw = cell.getValue();
        return typeof raw === 'number' ? (formatCurrencyRubNullable(raw) ?? '') : '';
      },
    },
    cell: renderCurrencyCell,
  }),
  columnHelper.accessor('profitWithAdvFact', {
    id: 'fact_profit_calc',
    header: ({ table }) =>
      createFactHeader(
        <InfoTooltip
          text="С учетом ДРР, раздач и внешнего трафика"
          position="bottom"
          delay={300}
          className="!flex !items-center !justify-center !w-full !h-full"
          textWrap
        >
          <span className="whitespace-pre-line">Прибыль{'\n'}расчетная</span>
        </InfoTooltip>,
        formatCurrencyRub(table.options.meta?.totals?.profitWithAdvFact ?? 0),
      ),
    size: WIDTHS.SM,
    enableSorting: false,
    meta: {
      thClassName: STYLES.thBase,
      tdClassName: factDataTdClassName,
      headerLabel: 'Прибыль расчетная',
      getExportValue: (cell) => {
        const raw = cell.getValue();
        return typeof raw === 'number' ? (formatCurrencyRubNullable(raw) ?? '') : '';
      },
    },
    cell: renderCurrencyCell,
  }),
  columnHelper.accessor('planProfit', {
    id: 'fact_plan_profit',
    header: ({ table }) =>
      createFactHeader(
        'План прибыли',
        formatCurrencyRub(table.options.meta?.totals?.planProfit ?? 0),
      ),
    size: WIDTHS.SM,
    enableSorting: false,
    meta: {
      thClassName: STYLES.thBase,
      tdClassName: factDataTdClassName,
      headerLabel: 'План прибыли',
      getExportValue: (cell) => {
        const raw = cell.getValue();
        return typeof raw === 'number' ? (formatCurrencyRubNullable(raw) ?? '') : '';
      },
    },
    cell: renderCurrencyCell,
  }),
  columnHelper.accessor(
    (row) =>
      getPlanCompletionFraction(row.planCompletionPercent, row.profitWithAdvFact, row.planProfit),
    {
      id: 'fact_plan_fulfillment',
      header: ({ table }) =>
        createFactHeader(
          'Вып. плана',
          formatFractionPercent(table.options.meta?.totals?.planCompletionPercent ?? 0),
        ),
      size: WIDTHS.SM,
      enableSorting: false,
      meta: {
        thClassName: STYLES.thBase,
        headerLabel: 'Вып. плана',
        tdClassName: (row: MonthlyPlanningRow) => {
          const fraction = getPlanCompletionFraction(
            row.planCompletionPercent,
            row.profitWithAdvFact,
            row.planProfit,
          );
          if (fraction == null) return factDataTdClassName;
          return clsx(factDataTdClassName, fillBgClass(fraction * 100));
        },
        getExportValue: (cell) => {
          const row = cell.row.original as MonthlyPlanningRow;
          const value = getPlanCompletionFraction(
            row.planCompletionPercent,
            row.profitWithAdvFact,
            row.planProfit,
          );
          return formatFractionPercentNullable(value) ?? '';
        },
      },
      cell: ({ row }) => {
        const value = getPlanCompletionFraction(
          row.original.planCompletionPercent,
          row.original.profitWithAdvFact,
          row.original.planProfit,
        );
        return <span className={CENTER_CELL_CLASS}>{formatFractionPercentNullable(value)}</span>;
      },
    },
  ),
  columnHelper.display({
    id: 'fact_plan_completed',
    header: ({ table }) =>
      createFactHeader(
        'План выпол\nнен',
        formatFractionPercent(table.options.meta?.totals?.isPlanCompleted ?? 0),
      ),
    size: WIDTHS.XXSM,
    enableSorting: false,
    meta: {
      thClassName: clsx(STYLES.thBase, STYLES.borderRight),
      tdClassName: clsx(STYLES.borderRight, 'bg-white'),
      disableCellSelection: true,
      disableMouseCellSelection: true,
      headerLabel: 'План выполнен',
    },
    cell: ({ row }) => <PlanningCheckboxCell row={row} field="isPlanCompleted" />,
  }),
];

const factDataColumnIds = [
  'fact_orders',
  'fact_spent',
  'fact_drr',
  'fact_distributions',
  'fact_orders_ext_pct',
  'fact_without_promos',
  'fact_profit_calc',
  'fact_plan_profit',
  'fact_plan_fulfillment',
  'fact_plan_completed',
];

export const factDataBlock: PlanningTableBlock<MonthlyPlanningRow> = {
  id: 'fact_data',
  section: {
    id: 'fact_data',
    label: 'ФАКТИЧЕСКИЕ ДАННЫЕ',
    barMarginLeft: 12,
    barColor: 'var(--color-lavender)',
    defaultExpanded: true,
    columnIds: factDataColumnIds,
  },
  columns: factDataBlockColumns as ColumnDef<MonthlyPlanningRow>[],
};
