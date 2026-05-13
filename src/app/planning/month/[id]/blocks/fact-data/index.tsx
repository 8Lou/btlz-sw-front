import type { ReactNode } from 'react';
import type { Column, ColumnDef } from '@tanstack/react-table';
import type { PlanningTableBlock } from '../types';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { columnHelper, getColumnSortIconState, SORT_ICON_COLUMN_WIDTH, WIDTHS } from '../utils';
import { CENTER_CELL_CLASS } from '../constants';
import {
  formatCurrencyRub,
  formatCurrencyRubNullable,
  formatFractionPercent,
  formatFractionPercentNullable,
} from '@/utils/format';
import clsx from 'clsx';
import SortIcon from '@/shared/ui/table/SortIcon';
import InfoTooltip from '@/shared/ui/tooltip/InfoTooltip';
import Checkbox from '@/shared/ui/checkbox/Checkbox';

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
    '!font-sans !p-0 [&::before]:hidden',
    'flex min-h-0 w-full flex-col !items-stretch',
  ),
  thBase: clsx('!font-sans !p-0 [&::before]:hidden', 'flex flex-col'),
  tdBase: clsx('!p-0 !text-center !font-sans !text-sm', '!bg-gray-100'),
  borderRight: clsx('!border-r !border-r-gray-600'),
  borderLeft: clsx('!border-l !border-l-gray-600'),
  lavenderHeaderBg: '!bg-lavender',
  greenHeaderBg: '!bg-green-100',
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

const createFactHeader = (
  column: Column<MonthlyPlanningRow, unknown>,
  title: ReactNode,
  subValue: string,
) => {
  const canSort = column.getCanSort();
  const sortHandler = column.getToggleSortingHandler();
  const sortSlot = renderFactSortIcon(column);

  return (
    <div
      className={clsx('flex h-full min-h-0 min-w-0 w-full flex-col', canSort && 'cursor-pointer')}
      onClick={canSort ? sortHandler : undefined}
      role={canSort ? 'button' : undefined}
      tabIndex={canSort ? 0 : undefined}
    >
      <div
        className={clsx(
          STYLES.thBase,
          STYLES.headerMain,
          'box-border !border-b !border-b-gray-300',
        )}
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
};

const factDataBlockColumns = [
  columnHelper.accessor('ordersSumFact', {
    id: 'fact_orders',
    header: ({ column, table }) =>
      createFactHeader(
        column,
        'Заказы',
        formatCurrencyRub(table.options.meta?.totals?.ordersSumFact ?? 0),
      ),
    size: WIDTHS.SM + SORT_ICON_COLUMN_WIDTH,
    meta: {
      showSortIcon: false,
      thClassName: clsx(STYLES.thHeaderCell, STYLES.lavenderHeaderBg),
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
        column,
        'Потрачено',
        formatCurrencyRub(table.options.meta?.totals?.advSumFact ?? 0),
      ),
    size: WIDTHS.SM + SORT_ICON_COLUMN_WIDTH,
    meta: {
      showSortIcon: false,
      thClassName: clsx(STYLES.thHeaderCell, STYLES.lavenderHeaderBg),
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
        column,
        'ДРР актуальный',
        formatFractionPercent(table.options.meta?.totals?.drrFact ?? 0),
      ),
    size: WIDTHS.SM + SORT_ICON_COLUMN_WIDTH,
    meta: {
      showSortIcon: false,
      thClassName: clsx(STYLES.thHeaderCell, STYLES.lavenderHeaderBg),
      tdClassName: factDataTdClassName,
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
        column,
        'Раздачи, р.',
        formatCurrencyRub(table.options.meta?.totals?.promoTotalCostFact ?? 0),
      ),
    size: WIDTHS.SM + SORT_ICON_COLUMN_WIDTH,
    meta: {
      showSortIcon: false,
      thClassName: clsx(STYLES.thHeaderCell, STYLES.lavenderHeaderBg),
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
        column,
        '% заказов\nс внешки',
        formatFractionPercent(table.options.meta?.totals?.ordersExtPercFact ?? 0),
      ),
    size: WIDTHS.XSM + SORT_ICON_COLUMN_WIDTH,
    meta: {
      showSortIcon: false,
      thClassName: clsx(STYLES.thHeaderCell, STYLES.lavenderHeaderBg),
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
        column,
        'без раздач\nи без\n внешки',
        formatCurrencyRub(table.options.meta?.totals?.ordersWithoutPromosFact ?? 0),
      ),
    size: WIDTHS.SM + SORT_ICON_COLUMN_WIDTH,
    meta: {
      showSortIcon: false,
      thClassName: clsx(STYLES.thHeaderCell, STYLES.lavenderHeaderBg),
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
        column,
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
    size: WIDTHS.SM + SORT_ICON_COLUMN_WIDTH,
    meta: {
      showSortIcon: false,
      headerCellStretch: true,
      thClassName: clsx(STYLES.thHeaderCell, STYLES.greenHeaderBg, STYLES.borderLeft),
      tdClassName: clsx(factDataTdClassName, STYLES.borderLeft),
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
        column,
        'План прибыли',
        formatCurrencyRub(table.options.meta?.totals?.planProfit ?? 0),
      ),
    size: WIDTHS.SM + SORT_ICON_COLUMN_WIDTH,
    meta: {
      showSortIcon: false,
      headerCellStretch: true,
      thClassName: clsx(STYLES.thHeaderCell, STYLES.greenHeaderBg),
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
          column,
          'Вып. плана',
          formatFractionPercent(table.options.meta?.totals?.planCompletionPercent ?? 0),
        ),
      size: WIDTHS.XSM + SORT_ICON_COLUMN_WIDTH,
      meta: {
        showSortIcon: false,
        thClassName: clsx(STYLES.thHeaderCell, STYLES.greenHeaderBg),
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
  columnHelper.accessor(
    (row) => {
      const fraction = getPlanCompletionFraction(
        row.planCompletionPercent,
        row.profitWithAdvFact,
        row.planProfit,
      );

      return fraction != null && fraction >= 1;
    },
    {
      id: 'fact_plan_completed',
      header: ({ column, table }) =>
        createFactHeader(
          column,
          'Выполнен',
          formatFractionPercent(table.options.meta?.totals?.isPlanCompleted ?? 0),
        ),
      size: WIDTHS.XXSM + SORT_ICON_COLUMN_WIDTH,
      meta: {
        showSortIcon: false,
        thClassName: clsx(STYLES.thHeaderCell, STYLES.greenHeaderBg, STYLES.borderRight),
        tdClassName: clsx(STYLES.borderRight, 'bg-white'),
        disableCellSelection: true,
        disableMouseCellSelection: true,
        headerLabel: 'Выполнен',
      },
      cell: ({ row }) => {
        const fraction = getPlanCompletionFraction(
          row.original.planCompletionPercent,
          row.original.profitWithAdvFact,
          row.original.planProfit,
        );
        const isCompleted = fraction != null && fraction >= 1;

        return (
          <div className="flex flex-col items-center justify-center gap-2.5 py-1.5 px-2">
            <Checkbox
              size="md"
              checked={isCompleted}
              disabled
              className="shrink-0 border !border-primary-500"
            />
          </div>
        );
      },
    },
  ),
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
