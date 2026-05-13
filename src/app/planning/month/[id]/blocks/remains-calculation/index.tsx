import type { ColumnDef } from '@tanstack/react-table';
import type { ReactNode } from 'react';
import clsx from 'clsx';
import type { PlanningTableBlock } from '../types';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import type { MonthlyPlanningTotals } from '../../model/MonthlyPlanningTotals';
import {
  columnHelper,
  getColumnSortIconState,
  type PlanningTotalsHeaderContext,
  SORT_ICON_COLUMN_WIDTH,
  WIDTHS,
} from '../utils';
import { CENTER_CELL_CLASS } from '../constants';
import InfoTooltip from '@/shared/ui/tooltip/InfoTooltip';
import { formatPieces } from '@/utils/format';
import SortIcon from '@/shared/ui/table/SortIcon';

const borderRight = '!border-r !border-r-gray-600';

const STYLES = {
  headerSub: clsx('h-7.5 flex items-center justify-center font-medium text-sm', 'leading-[100%]'),
  thBase: clsx('!bg-light-blue !font-sans !p-0 [&::before]:hidden', 'flex flex-col'),
} as const;

const groupThClassName =
  `!bg-light-blue [&::before]:hidden !border-b !border-gray-300 !max-h-15 !min-h-7.5 !font-sans !font-medium !text-sm !leading-[120%] !text-center !p-0 ${ 
  borderRight}`;

const remainsTdClassName = clsx('bg-gray-100', 'text-center');

const getRemainsRequiredTdClassName = (row: MonthlyPlanningRow): string => {
  const requiredToSupply = row.requiredCount;
  const stocksFbo = row.stocksFbo;

  if (requiredToSupply == null || stocksFbo == null) {
    return clsx('text-center', 'bg-gray-100');
  }

  const isHighlighted = requiredToSupply > stocksFbo;

  return clsx('text-center', isHighlighted ? 'bg-rose-light' : 'bg-gray-100');
};

const getRemainsToDeliveryTdClassName = (row: MonthlyPlanningRow): string => {
  const value = row.toSupply;

  if (value == null) {
    return clsx('text-center', borderRight, 'bg-gray-100');
  }

  const isHighlighted = value > 0;

  return clsx('text-center', borderRight, isHighlighted ? 'bg-rose-light' : 'bg-gray-100');
};

interface RemainsLeafConfig {
  id: string;
  fieldName: keyof MonthlyPlanningRow;
  totalsKey: keyof MonthlyPlanningTotals;
  name: ReactNode;
  exportLabel: string;
  withRightBorder?: boolean;
  tdClassName?: string | ((row: MonthlyPlanningRow) => string);
}

const REMAINS_FBO_TOOLTIP = 'FBO - остатки на складах маркетплейса';
const REMAINS_FBS_TOOLTIP = 'FBS - остатки на складе селлера';
const REMAINS_REQUIRED_TOOLTIP = 'С учётом % выкупа';
const REMAINS_TO_DELIVERY_TOOLTIP = 'Добавляет +30% к необходимому количеству';

const TitleWithTooltip = ({ text, children }: { text: string; children: ReactNode }) => (
  <InfoTooltip
    text={text}
    position="bottom"
    delay={300}
    className="!flex !items-center !justify-center"
    textWrap
  >
    <span>{children}</span>
  </InfoTooltip>
);

const LEAF_CONFIGS: RemainsLeafConfig[] = [
  {
    id: 'remains_stocks_fbo',
    fieldName: 'stocksFbo',
    totalsKey: 'stocksFbo',
    name: <TitleWithTooltip text={REMAINS_FBO_TOOLTIP}>Остатки FBO</TitleWithTooltip>,
    exportLabel: 'Остатки FBO',
    tdClassName: remainsTdClassName,
  },
  {
    id: 'remains_stocks_fbs',
    fieldName: 'stocksFbs',
    totalsKey: 'stocksFbs',
    name: <TitleWithTooltip text={REMAINS_FBS_TOOLTIP}>Остатки FBS</TitleWithTooltip>,
    exportLabel: 'Остатки FBS',
    tdClassName: remainsTdClassName,
  },
  {
    id: 'remains_required',
    fieldName: 'requiredCount',
    totalsKey: 'requiredCount',
    name: <TitleWithTooltip text={REMAINS_REQUIRED_TOOLTIP}>Необходимо</TitleWithTooltip>,
    exportLabel: 'Необходимо',
    tdClassName: getRemainsRequiredTdClassName,
  },
  {
    id: 'remains_to_delivery',
    fieldName: 'toSupply',
    totalsKey: 'toSupply',
    name: <TitleWithTooltip text={REMAINS_TO_DELIVERY_TOOLTIP}>К поставке</TitleWithTooltip>,
    exportLabel: 'К поставке',
    tdClassName: getRemainsToDeliveryTdClassName,
    withRightBorder: true,
  },
];

function renderTotalsHeader(config: RemainsLeafConfig) {
  // eslint-disable-next-line react/display-name
  return ({ column, table }: PlanningTotalsHeaderContext) => {
    const sortState = getColumnSortIconState(column);
    const canSort = column.getCanSort();
    const sortHandler = column.getToggleSortingHandler();
    const totalRaw = table.options.meta?.totals?.[config.totalsKey];
    const totalNum = typeof totalRaw === 'number' ? totalRaw : 0;
    const totalText = formatPieces(totalNum);

    const headerClass = clsx('!bg-light-blue', STYLES.headerSub);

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
          <div className="flex min-h-0 min-w-0 shrink items-center justify-center px-1">
            {totalText}
          </div>
          <div className="flex min-h-0 min-w-0 flex-1 items-center justify-end pr-0.5">
            {canSort ? <SortIcon width={14} height={14} sortState={sortState} /> : null}
          </div>
        </div>
      </div>
    );
  };
}

const remainsLeafColumns = LEAF_CONFIGS.map((config) =>
  columnHelper.accessor(config.fieldName as 'stocksFbo', {
    id: config.id,
    header: renderTotalsHeader(config),
    size: WIDTHS.SM + SORT_ICON_COLUMN_WIDTH,
    meta: {
      showSortIcon: false,
      thClassName: clsx(STYLES.thBase, config.withRightBorder && borderRight),
      tdClassName: config.tdClassName,
      headerLabel: config.exportLabel,
      getExportValue: (cell) => String(cell.getValue() ?? ''),
    },
    cell: ({ getValue }) => (
      <span className={CENTER_CELL_CLASS}>{formatPieces(getValue() as number | null)}</span>
    ),
  }),
);

const remainsCalculationGroupColumn = columnHelper.group({
  id: 'remains_calculation_section',
  header: 'Расчёт остатков',
  meta: {
    thClassName: groupThClassName,
  },
  columns: remainsLeafColumns,
});

const remainsCalculationColumnIds = [
  'remains_stocks_fbo',
  'remains_stocks_fbs',
  'remains_required',
  'remains_to_delivery',
];

export const remainsCalculationBlock: PlanningTableBlock<MonthlyPlanningRow> = {
  id: 'remains_calculation',
  section: {
    id: 'remains_calculation',
    label: 'План остатков',
    barColor: 'var(--color-light-blue)',
    barMarginLeft: 12,
    defaultExpanded: true,
    columnIds: remainsCalculationColumnIds,
  },
  columns: [remainsCalculationGroupColumn] as ColumnDef<MonthlyPlanningRow>[],
};
