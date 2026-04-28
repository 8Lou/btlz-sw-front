import type { ReactNode } from 'react';
import type { Column, ColumnDef } from '@tanstack/react-table';
import type { PlanningTableBlock } from '../types';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { columnHelper, getColumnSortIconState, SORT_ICON_COLUMN_WIDTH, WIDTHS } from '../utils';
import { CENTER_CELL_CLASS } from '../constants';
import {
  formatCurrencyRubNullable,
  formatFractionPercentNullable,
  formatValueOrDash,
} from '@/utils/format';
import clsx from 'clsx';
import SortIcon from '@/shared/ui/table/SortIcon';
import InfoTooltip from '@/shared/ui/tooltip/InfoTooltip';
import PlanningCheckboxCell from '@/app/planning/month/[id]/ui/cells/PlanningCheckboxCell';

const STYLES = {
  headerMain: clsx(
    'h-15 flex items-center justify-center',
    '!font-sans !font-medium leading-[120%] text-center text-gray-900 whitespace-pre-line',
  ),
  headerSub: clsx(
    'h-7.5 flex items-center justify-center',
    '!font-sans !font-medium leading-[120%] text-center text-gray-900',
  ),
  thHeaderCell: clsx(
    '!bg-lavender !font-sans !p-0 [&::before]:hidden',
    'flex min-h-0 w-full flex-col !items-stretch',
  ),
  thBase: clsx('!bg-lavender !font-sans !p-0 [&::before]:hidden', 'flex flex-col'),
  tdBase: clsx('!p-0 !text-center !font-sans !text-sm', '!bg-gray-100'),
  borderRight: clsx('!border-r-1 !border-r-gray-600'),
} as const;

const factDataTdClassName = STYLES.tdBase;

const renderCurrencyCell = ({ getValue }: { getValue: () => number | null }) => (
  <span className={CENTER_CELL_CLASS}>
    {formatValueOrDash(getValue(), (v) => formatCurrencyRubNullable(v))}
  </span>
);

const renderPercentCell = ({ getValue }: { getValue: () => number | null }) => (
  <span className={CENTER_CELL_CLASS}>
    {formatValueOrDash(getValue(), (v) => formatFractionPercentNullable(v))}
  </span>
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

const renderFactSortIcon = (column: Column<MonthlyPlanningRow, unknown>) => {
  if (!column.getCanSort()) return null;
  return (
    <SortIcon
      width={14}
      height={14}
      sortState={getColumnSortIconState(column)}
      className="shrink-0"
    />
  );
};

const createFactHeader = (title: ReactNode, subValue: string, sortSlot?: ReactNode) => (
  <div className="flex h-full min-h-0 min-w-0 w-full flex-col">
    <div
      className={clsx(STYLES.thBase, STYLES.headerMain, 'box-border !border-b !border-b-gray-300')}
    >
      {title}
    </div>
    <div
      className={clsx(
        STYLES.thBase,
        STYLES.headerSub,
        sortSlot && '!flex-row w-full flex-nowrap items-center',
      )}
    >
      {sortSlot ? (
        <>
          <div className="min-h-0 min-w-0 flex-1" aria-hidden />
          <span className="shrink px-1 text-center">{subValue}</span>
          <div className="flex min-h-0 min-w-0 flex-1 items-center justify-end pr-0.5">
            {sortSlot}
          </div>
        </>
      ) : (
        subValue
      )}
    </div>
  </div>
);

const factDataBlockColumns = [
  columnHelper.accessor('ordersSumFact', {
    id: 'fact_orders',
    header: ({ column, table }) =>
      createFactHeader(
        'Заказы',
        table.options.meta?.totals?.ordersSumFact == null
          ? '—'
          : formatCurrencyRubNullable(table.options.meta?.totals?.ordersSumFact),
        renderFactSortIcon(column),
      ),
    size: WIDTHS.SM + SORT_ICON_COLUMN_WIDTH,
    meta: {
      showSortIcon: false,
      thClassName: STYLES.thHeaderCell,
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
    header: ({ column, table }) =>
      createFactHeader(
        'Потрачено',
        table.options.meta?.totals?.advSumFact == null
          ? '—'
          : formatCurrencyRubNullable(table.options.meta?.totals?.advSumFact),
        renderFactSortIcon(column),
      ),
    size: WIDTHS.SM + SORT_ICON_COLUMN_WIDTH,
    meta: {
      showSortIcon: false,
      thClassName: STYLES.thHeaderCell,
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
    header: ({ column, table }) =>
      createFactHeader(
        'ДРР актуальный',
        table.options.meta?.totals?.drrFact == null
          ? '—'
          : formatFractionPercentNullable(table.options.meta?.totals?.drrFact),
        renderFactSortIcon(column),
      ),
    size: WIDTHS.SM + SORT_ICON_COLUMN_WIDTH,
    meta: {
      showSortIcon: false,
      thClassName: clsx(STYLES.borderRight, STYLES.thHeaderCell),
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
    header: ({ column, table }) =>
      createFactHeader(
        'Раздачи, р.',
        table.options.meta?.totals?.promoTotalCostFact == null
          ? '—'
          : formatCurrencyRubNullable(table.options.meta?.totals?.promoTotalCostFact),
        renderFactSortIcon(column),
      ),
    size: WIDTHS.SM + SORT_ICON_COLUMN_WIDTH,
    meta: {
      showSortIcon: false,
      thClassName: STYLES.thHeaderCell,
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
    header: ({ column, table }) =>
      createFactHeader(
        '% заказов\nс внешки',
        table.options.meta?.totals?.ordersExtPercFact == null
          ? '—'
          : formatFractionPercentNullable(table.options.meta?.totals?.ordersExtPercFact),
        renderFactSortIcon(column),
      ),
    size: WIDTHS.SM + SORT_ICON_COLUMN_WIDTH,
    meta: {
      showSortIcon: false,
      thClassName: STYLES.thHeaderCell,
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
    header: ({ column, table }) =>
      createFactHeader(
        'без раздач\nи без\n внешки',
        table.options.meta?.totals?.ordersWithoutPromosFact == null
          ? '—'
          : formatCurrencyRubNullable(table.options.meta?.totals?.ordersWithoutPromosFact),
        renderFactSortIcon(column),
      ),
    size: WIDTHS.SM + SORT_ICON_COLUMN_WIDTH,
    meta: {
      showSortIcon: false,
      thClassName: STYLES.thHeaderCell,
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
    header: ({ column, table }) =>
      createFactHeader(
        <InfoTooltip
          text="С учетом ДРР, раздач и внешнего трафика"
          position="bottom"
          delay={300}
          parentClassName="!flex h-full w-full min-h-0 flex-col items-center justify-center text-center"
          textWrap
        >
          <span className="whitespace-pre-line text-center leading-[120%]">
            Прибыль{'\n'}расчетная
          </span>
        </InfoTooltip>,
        table.options.meta?.totals?.profitWithAdvFact == null
          ? '—'
          : formatCurrencyRubNullable(table.options.meta?.totals?.profitWithAdvFact),
        renderFactSortIcon(column),
      ),
    size: WIDTHS.SM + SORT_ICON_COLUMN_WIDTH,
    meta: {
      showSortIcon: false,
      headerCellStretch: true,
      thClassName: clsx(STYLES.thHeaderCell, '!border-r !border-r-gray-300'),
      tooltipText: true,
      tdClassName: clsx(factDataTdClassName, '!border-r !border-r-gray-300'),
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
    header: ({ column, table }) =>
      createFactHeader(
        'План прибыли',
        table.options.meta?.totals?.planProfit == null
          ? '—'
          : formatCurrencyRubNullable(table.options.meta?.totals?.planProfit),
        renderFactSortIcon(column),
      ),
    size: WIDTHS.SM + SORT_ICON_COLUMN_WIDTH,
    meta: {
      showSortIcon: false,
      headerCellStretch: true,
      thClassName: STYLES.thHeaderCell,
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
      header: ({ column, table }) =>
        createFactHeader(
          'Вып. плана',
          table.options.meta?.totals?.planCompletionPercent == null
            ? '—'
            : formatFractionPercentNullable(table.options.meta?.totals?.planCompletionPercent),
          renderFactSortIcon(column),
        ),
      size: WIDTHS.SM + SORT_ICON_COLUMN_WIDTH,
      meta: {
        showSortIcon: false,
        thClassName: STYLES.thHeaderCell,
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
        return (
          <span className={CENTER_CELL_CLASS}>
            {formatValueOrDash(value, (v) => formatFractionPercentNullable(v))}
          </span>
        );
      },
    },
  ),
  columnHelper.accessor((row) => row.isPlanCompleted, {
    id: 'fact_plan_completed',
    header: ({ column, table }) =>
      createFactHeader(
        'План выпол\nнен',
        table.options.meta?.totals?.isPlanCompleted == null
          ? '—'
          : formatFractionPercentNullable(table.options.meta?.totals?.isPlanCompleted),
        renderFactSortIcon(column),
      ),
    size: WIDTHS.XXSM + SORT_ICON_COLUMN_WIDTH,
    meta: {
      showSortIcon: false,
      thClassName: clsx(STYLES.thHeaderCell, STYLES.borderRight),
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
