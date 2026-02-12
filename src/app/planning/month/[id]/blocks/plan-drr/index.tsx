import type { ColumnDef } from '@tanstack/react-table';
import type { PlanningTableBlock } from '../types';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { columnHelper, formatRubValue } from '../utils';
import clsx from 'clsx';

const DRR_CONFIG = {
  columnWidth: 100,
} as const;

const STYLES = {
  headerMain:
    'h-15 flex items-center justify-center font-semibold text-sm whitespace-pre-line leading-0.3',
  headerSub: 'h-7.5 flex items-center justify-center font-medium text-sm leading-[100%]',
  cell: 'w-full h-full flex items-center justify-center',
  thBase: '!bg-peach !font-sans !p-0 [&::before]:hidden flex flex-col',
  tdBase: '!p-0 !text-center !font-sans !text-sm',
} as const;

type DrrFieldName = 'drr_rub' | 'drr_orders' | 'drr_buyouts';

interface DrrColumnConfig {
  id: string;
  name: string;
  fieldName: DrrFieldName;
}

const DRR_COLUMNS: DrrColumnConfig[] = [
  {
    id: 'drr_from_orders',
    name: 'ДРР, р.',
    fieldName: 'drr_rub',
  },
  {
    id: 'drr_from_buyouts',
    name: 'ДРР от заказов',
    fieldName: 'drr_orders',
  },
  {
    id: 'drr_month',
    name: 'ДРР от выкупов',
    fieldName: 'drr_buyouts',
  },
] as const;

const createDrrColumn = (config: DrrColumnConfig) => {
  const headerBgClass = '!bg-peach';
  const headerClass = `${headerBgClass} ${STYLES.headerSub}`;
  const thClassName = `${STYLES.thBase} ${headerBgClass}`;

  return columnHelper.accessor(
    (row: MonthlyPlanningRow) => (row as any)[config.fieldName] as number | null | undefined,
    {
      id: config.id,
      header: () => (
        <div className="flex flex-col h-full w-full">
          <div className={clsx(headerClass, '!border-b !border-gray-300')}>
            {config.name}
          </div>
          <div className={clsx(headerClass, '!border-b !border-gray')}>
            0 ₽
          </div>
        </div>
      ),
      size: DRR_CONFIG.columnWidth,
      enableSorting: false,
      meta: {
        thClassName,
        tdClassName: STYLES.tdBase,
      },
      cell: (ctx) => {
        const value = (ctx.getValue() as number | null) ?? 0;
        const formattedValue = formatRubValue(value);

        return (
          <div className={clsx('!bg-gray-light', STYLES.cell)}>
            {formattedValue}
          </div>
        );
      },
    },
  );
};

const planDrrBlockColumns = DRR_COLUMNS.map((column) => createDrrColumn(column));

const planDrrGroupColumn = columnHelper.group({
  id: 'plan_drr_prev_30_days',
  header: 'Предыдущие 30 дней',
  meta: {
    thClassName:
      '!bg-peach [&::before]:hidden !border-b !border-gray-300 !max-h-15 !min-h-7.5 !font-sans !font-medium !text-sm !leading-[120%] !text-center !p-0',
  },
  columns: planDrrBlockColumns,
});

export const planDrrBlock: PlanningTableBlock<MonthlyPlanningRow> = {
  id: 'plan_drr',
  section: {
    id: 'plan_drr',
    label: 'План по ДРР',
    barColor: 'var(--color-peach)',
    defaultExpanded: true,
    barMarginLeft: 12,
    columnIds: DRR_COLUMNS.map((column) => column.id),
  },
  columns: [planDrrGroupColumn] as ColumnDef<MonthlyPlanningRow>[],
};
