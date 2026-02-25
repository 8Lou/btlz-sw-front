import type { ReactNode } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import type { PlanningTableBlock } from '../types';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { columnHelper, WIDTHS } from '../utils';
import { CENTER_CELL_CLASS } from '../constants';
import { formatCurrencyRub, formatPercent } from '@/utils/format';
import clsx from 'clsx';
import InfoTooltip from '@/shared/ui/tooltip/InfoTooltip';
import PlanningCheckboxCell from '../../ui/cells/PlanningCheckboxCell';

const STYLES = {
  headerMain:
    'h-15 flex items-center justify-center !font-sans !font-medium leading-[120%] text-center text-gray-900 whitespace-pre-line',
  headerSub:
    'h-7.5 flex items-center justify-center !font-sans !font-medium leading-[120%] text-center text-gray-900 !border-t-1 !border-gray-300',
  thBase:
    '!bg-lavender !font-sans !p-0 [&::before]:hidden flex flex-col',
  tdBase: '!p-0 !text-center !font-sans !text-sm !bg-gray-100',
  borderRight: '!border-r-1 !border-r-gray-600',
  borderBottom: '!border-b-1 !border-b-gray-600',
} as const;

const factDataTdClassName = STYLES.tdBase;

const renderCurrencyCell = ({ getValue }: { getValue: () => number }) => (
  <span className={CENTER_CELL_CLASS}>{formatCurrencyRub(getValue())}</span>
);

const renderPercentCell = ({ getValue }: { getValue: () => number | null }) => (
  <span className={CENTER_CELL_CLASS}>{formatPercent(getValue() ?? 0)}</span>
);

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
    <div className={clsx(STYLES.thBase, STYLES.headerSub, STYLES.borderBottom)}>
      {subValue}
    </div>
  </div>
);

const factDataBlockColumns = [
  columnHelper.accessor('orders_sum_fact', {
    id: 'fact_orders',
    header: () => createFactHeader('Заказы', '0 ₽'),
    size: WIDTHS.SM,
    enableSorting: false,
    meta: {
      thClassName: STYLES.thBase,
      tdClassName: factDataTdClassName,
    },
    cell: renderCurrencyCell,
  }),
  columnHelper.accessor('adv_sum_fact', {
    id: 'fact_spent',
    header: () => createFactHeader('Потрачено', '0 ₽'),
    size: WIDTHS.SM,
    enableSorting: false,
    meta: {
      thClassName: STYLES.thBase,
      tdClassName: factDataTdClassName,
    },
    cell: renderCurrencyCell,
  }),
  columnHelper.accessor('drr_fact', {
    id: 'fact_drr',
    header: () => createFactHeader('ДРР актуальный', '0%'),
    size: WIDTHS.SM,
    enableSorting: false,
    meta: {
      thClassName: `${STYLES.borderRight} ${STYLES.thBase}`,
      tdClassName: `${factDataTdClassName} ${STYLES.borderRight}` ,
    },
    cell: renderPercentCell,
  }),
  columnHelper.accessor('promo_total_cost_fact', {
    id: 'fact_distributions',
    header: () => createFactHeader('Раздачи, р.', '0 ₽'),
    size: WIDTHS.SM,
    enableSorting: false,
    meta: {
      thClassName: STYLES.thBase,
      tdClassName: factDataTdClassName,
    },
    cell: renderCurrencyCell,
  }),
  columnHelper.accessor('orders_ext_perc_fact', {
    id: 'fact_orders_ext_pct',
    header: () => createFactHeader('% заказов\nс внешки', '0%'),
    size: WIDTHS.SM,
    enableSorting: false,
    meta: {
      thClassName: STYLES.thBase,
      tdClassName: factDataTdClassName,
    },
    cell: renderPercentCell,
  }),
  columnHelper.accessor('orders_without_promos_fact', {
    id: 'fact_without_promos',
    header: () => createFactHeader('без раздач\nи без\n внешки', '0 ₽'),
    size: WIDTHS.SM,
    enableSorting: false,
    meta: {
      thClassName: STYLES.thBase,
      tdClassName: factDataTdClassName,
    },
    cell: renderCurrencyCell,
  }),
  columnHelper.accessor('profit_with_adv_fact', {
    id: 'fact_profit_calc',
    header: () =>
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
        '0 ₽',
      ),
    size: WIDTHS.SM,
    enableSorting: false,
    meta: {
      thClassName: STYLES.thBase,
      tdClassName: factDataTdClassName,
    },
    cell: renderCurrencyCell,
  }),
  columnHelper.accessor('plan_month', {
    id: 'fact_plan_profit',
    header: () => createFactHeader('План прибыли', '0 ₽'),
    size: WIDTHS.SM,
    enableSorting: false,
    meta: {
      thClassName: STYLES.thBase,
      tdClassName: factDataTdClassName,
    },
    cell: renderCurrencyCell,
  }),
  columnHelper.accessor(
    (row) => {
      const pct = row.plan_completion_percent;
      if (pct != null) return pct / 100;
      const profit = row.profit_with_adv_fact ?? 0;
      const plan = row.plan_month;
      if (!plan || plan <= 0) return null;
      return profit / plan;
    },
    {
      id: 'fact_plan_fulfillment',
      header: () => createFactHeader('Вып. плана', '0%'),
      size: WIDTHS.SM,
      enableSorting: false,
      meta: {
        thClassName: STYLES.thBase,
        tdClassName: (row: MonthlyPlanningRow) => {
          const value = row.plan_completion_percent;
          const plan = row.plan_month;
          if (!plan) return factDataTdClassName;
          const profit = row.profit_with_adv_fact ?? 0;
          const percent =
            value != null ? value : (profit / plan) * 100;
          return clsx(factDataTdClassName, fillBgClass(percent));
        },
      },
      cell: ({ row }) => {
        const pct = row.original.plan_completion_percent;
        const profit = row.original.profit_with_adv_fact;
        const plan = row.original.plan_month;
        let value: number | null = pct != null ? pct / 100 : null;
        if (value == null && plan && plan > 0) {
          value = (profit ?? 0) / plan;
        }
        return (
          <span className={CENTER_CELL_CLASS}>{formatPercent(value ?? 0)}</span>
        );
      },
    },
  ),
  columnHelper.display({
    id: 'fact_plan_completed',
    header: () => createFactHeader('План выпол\nнен', '0%'),
    size: WIDTHS.XXSM,
    enableSorting: false,
    meta: {
      thClassName:  `${STYLES.thBase} ${STYLES.borderRight}`,
      tdClassName:  `${STYLES.borderRight} bg-white`,
      disableCellSelection: true,
    },
    cell: ({ row }) => <PlanningCheckboxCell row={row} field="is_plan_completed" />,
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
