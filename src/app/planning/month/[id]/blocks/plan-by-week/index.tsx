import type { CellContext, ColumnDef } from '@tanstack/react-table';
import type { PlanningTableBlock } from '@/app/planning/month/[id]/blocks/types';
import type { MonthlyPlanningRow } from '@/app/planning/month/[id]/model/MonthlyPlanningRow';
import { columnHelper, WIDTHS } from '@/app/planning/month/[id]/blocks/utils';
import { CENTER_CELL_CLASS } from '@/app/planning/month/[id]/blocks/constants';
import { formatCurrencyRub, formatPercent, parseRubValue } from '@/utils/format';
import EditableCell from '@/app/planning/month/[id]/ui/cells/EditableCell';
import { useTableData } from '@/app/planning/month/[id]/context/TableDataContext';
import clsx from 'clsx';
import { ColumnSumHeader } from '@/app/planning/month/[id]/ui/ColumnSumHeader';
import { getWeek5Label } from '@/app/planning/month/[id]/lib/get-week-5-label';
import { parsePercentInput } from '@/app/planning/month/[id]/blocks/lib/parsers';

const STYLES = {
  groupTh:
    '!bg-lavender [&::before]:hidden !font-sans !font-medium border-b-1 border-b-gray-300 !row-end-3',
  leafTh:
    '!bg-lavender !font-sans !font-medium border-b-1 border-b-gray-600 !row-start-3 !row-end-4',
  td: 'text-center !p-0',
  cell: 'w-full h-full flex items-center justify-center',
} as const;

const PLAN2_SUM_KEYS = ['drrRubW1', 'drrRubW2', 'drrRubW3', 'drrRubW4', 'drrRubW5'] as const;

const PLAN2_COUNT_KEYS = ['drrW1', 'drrW2', 'drrW3', 'drrW4', 'drrW5'] as const;

const PlanByWeekRubCell = ({
  ctx,
  fieldName,
}: {
  ctx: CellContext<MonthlyPlanningRow, number | null>;
  fieldName: keyof MonthlyPlanningRow;
}) => {
  const { filters } = useTableData();
  const isWeeklyCalculation = !!filters?.isWeeklyCalculation;
  const value = ctx.getValue();

  if (!isWeeklyCalculation) {
    return (
      <span className={clsx(CENTER_CELL_CLASS, 'bg-gray-100')}>{formatCurrencyRub(value)}</span>
    );
  }

  return (
    <div className={clsx('!bg-white', STYLES.cell)}>
      <EditableCell
        value={value}
        nmId={ctx.row.original.nmId}
        fieldName={fieldName}
        cellId={ctx.cell.id}
        formatValue={formatCurrencyRub}
        parseValue={parseRubValue}
      />
    </div>
  );
};

const PlanByWeekPercentCell = ({
  ctx,
  fieldName,
}: {
  ctx: CellContext<MonthlyPlanningRow, number | null>;
  fieldName: keyof MonthlyPlanningRow;
}) => {
  const { filters } = useTableData();
  const isWeeklyCalculation = !!filters?.isWeeklyCalculation;
  const value = (ctx.getValue() as number | null) ?? null;

  if (!isWeeklyCalculation) {
    return <span className={clsx(CENTER_CELL_CLASS, 'bg-gray-100')}>{formatPercent(value)}</span>;
  }

  return (
    <div className={clsx('!bg-white', STYLES.cell)}>
      <EditableCell
        value={value}
        nmId={ctx.row.original.nmId}
        fieldName={fieldName}
        cellId={ctx.cell.id}
        formatValue={(v) => formatPercent(v, 2)}
        parseValue={parsePercentInput}
      />
    </div>
  );
};

function buildWeekGroup(weekKey: number) {
  const index = weekKey - 1;
  const sumKey = PLAN2_SUM_KEYS[index] as keyof MonthlyPlanningRow;
  const countKey = PLAN2_COUNT_KEYS[index] as keyof MonthlyPlanningRow;

  return [
    columnHelper.accessor((row) => row[sumKey] as number | null, {
      id: `plan_by_week2_w${weekKey}_sum`,
      header: () => <ColumnSumHeader accessor={sumKey} format="currency" />,
      enableSorting: false,
      size: WIDTHS.SM,
      meta: {
        thClassName: STYLES.leafTh,
        tdClassName: STYLES.td,
      },
      cell: (ctx) => <PlanByWeekRubCell ctx={ctx} fieldName={sumKey} />,
    }),
    columnHelper.accessor((row) => row[countKey] as number | null, {
      id: `plan_by_week2_w${weekKey}_count`,
      header: () => <ColumnSumHeader accessor={countKey} format="percent" />,
      enableSorting: false,
      size: WIDTHS.XSM,
      meta: {
        thClassName: STYLES.leafTh,
        tdClassName: STYLES.td,
      },
      cell: (ctx) => <PlanByWeekPercentCell ctx={ctx} fieldName={countKey} />,
    }),
  ];
}

const planByWeekBlockColumns = [
  columnHelper.group({
    id: 'plan_by_week2_week_1',
    header: 'Неделя 1',
    meta: {
      thClassName: STYLES.groupTh,
    },
    columns: buildWeekGroup(1),
  }),
  columnHelper.group({
    id: 'plan_by_week2_week_2',
    header: 'Неделя 2',
    meta: {
      thClassName: STYLES.groupTh,
    },
    columns: buildWeekGroup(2),
  }),
  columnHelper.group({
    id: 'plan_by_week2_week_3',
    header: 'Неделя 3',
    meta: {
      thClassName: STYLES.groupTh,
    },
    columns: buildWeekGroup(3),
  }),
  columnHelper.group({
    id: 'plan_by_week2_week_4',
    header: 'Неделя 4',
    meta: {
      thClassName: STYLES.groupTh,
    },
    columns: buildWeekGroup(4),
  }),
  columnHelper.group({
    id: 'plan_by_week2_week_5',
    header: () => {
      const year = new Date().getFullYear();
      const month = new Date().getMonth() + 1;
      return getWeek5Label(year, month);
    },
    size: WIDTHS.XL3,
    meta: {
      thClassName: STYLES.groupTh,
    },
    columns: buildWeekGroup(5),
  }),
];

const planByWeekColumnIds = [
  'plan_by_week2_w1_sum',
  'plan_by_week2_w1_count',
  'plan_by_week2_w2_sum',
  'plan_by_week2_w2_count',
  'plan_by_week2_w3_sum',
  'plan_by_week2_w3_count',
  'plan_by_week2_w4_sum',
  'plan_by_week2_w4_count',
  'plan_by_week2_w5_sum',
  'plan_by_week2_w5_count',
];

export const planByWeekBlock: PlanningTableBlock<MonthlyPlanningRow> = {
  id: 'plan_by_week2',
  section: {
    id: 'plan_by_week2',
    label: 'План  дрр  по  неделям',
    barColor: 'var(--color-lavender)',
    defaultExpanded: true,
    columnIds: planByWeekColumnIds,
  },
  columns: planByWeekBlockColumns as ColumnDef<MonthlyPlanningRow>[],
};
