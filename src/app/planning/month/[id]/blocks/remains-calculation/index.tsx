import type { ColumnDef } from '@tanstack/react-table';
import clsx from 'clsx';
import type { PlanningTableBlock } from '../types';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { columnHelper, SORT_ICON_COLUMN_WIDTH, WIDTHS } from '../utils';
import { CENTER_CELL_CLASS } from '../constants';
import InfoTooltip from '@/shared/ui/tooltip/InfoTooltip';
import { formatPieces } from '@/utils/format';

const remainsBorderBottomLight = 'border-b-1 border-b-gray-300';
const remainsBorderBottomDark = 'border-b-1 border-b-gray-600';
const remainsBorderRight = 'border-r-1 border-r-gray-600';
const fontStyle = '!font-sans !font-medium';

const remainsGroupThClassName = clsx(
  fontStyle,
  remainsBorderBottomLight,
  '!bg-light-blue',
  '[&::before]:hidden',
  'whitespace-nowrap',
);
const remainsGroupThWithRightBorder = clsx(remainsGroupThClassName, remainsBorderRight);
const remainsLeafThClassName = clsx(remainsBorderBottomDark, fontStyle, '!bg-light-blue');
const remainsLeafThWithRightBorder = clsx(remainsLeafThClassName, remainsBorderRight);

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
    return clsx('text-center', remainsBorderRight, 'bg-gray-100');
  }

  const isHighlighted = value > 0;
  return clsx('text-center', remainsBorderRight, isHighlighted ? 'bg-rose-light' : 'bg-gray-100');
};

const remainsCalculationBlockColumns = [
  columnHelper.group({
    id: 'remains_calculation_section',
    header: 'Расчёт остатков',
    meta: {
      thClassName: remainsGroupThWithRightBorder,
    },
    columns: [
      columnHelper.group({
        id: 'remains_fbo_group',
        header: () => (
          <InfoTooltip
            text="FBO - остатки на складах маркетплейса"
            position="bottom"
            delay={300}
            className="!flex !items-center !justify-center"
            textWrap
          >
            <span>Остатки FBO</span>
          </InfoTooltip>
        ),
        size: WIDTHS.SM + SORT_ICON_COLUMN_WIDTH,
        meta: {
          thClassName: remainsGroupThClassName,
          tooltipText: true,
          headerLabel: 'Остатки FBO',
        },
        columns: [
          columnHelper.accessor('stocksFbo', {
            id: 'remains_stocks_fbo',
            header: ({ table }) => formatPieces(table.options.meta?.totals?.stocksFbo ?? 0),
            size: WIDTHS.SM + SORT_ICON_COLUMN_WIDTH,
            meta: {
              showSortIcon: true,
              thClassName: remainsLeafThClassName,
              tdClassName: remainsTdClassName,
              headerLabel: 'Остатки FBO',
              getExportValue: (cell) => String(cell.getValue() ?? ''),
            },
            cell: ({ getValue }) => (
              <span className={CENTER_CELL_CLASS}>{formatPieces(getValue())}</span>
            ),
          }),
        ],
      }),
      columnHelper.group({
        id: 'remains_fbs_group',
        header: () => (
          <InfoTooltip
            text="FBS - остатки на складе селлера"
            position="bottom"
            delay={300}
            className="!flex !items-center !justify-center"
            textWrap
          >
            <span>Остатки FBS</span>
          </InfoTooltip>
        ),
        meta: {
          thClassName: remainsGroupThClassName,
          tooltipText: true,
          headerLabel: 'Остатки FBS',
        },
        columns: [
          columnHelper.accessor('stocksFbs', {
            id: 'remains_stocks_fbs',
            header: ({ table }) => formatPieces(table.options.meta?.totals?.stocksFbs ?? 0),
            size: WIDTHS.SM + SORT_ICON_COLUMN_WIDTH,
            meta: {
              showSortIcon: true,
              thClassName: remainsLeafThClassName,
              tdClassName: remainsTdClassName,
              headerLabel: 'Остатки FBS',
              getExportValue: (cell) => String(cell.getValue() ?? ''),
            },
            cell: ({ getValue }) => (
              <span className={CENTER_CELL_CLASS}>{formatPieces(getValue())}</span>
            ),
          }),
        ],
      }),
      columnHelper.group({
        id: 'remains_required_group',
        header: () => (
          <InfoTooltip
            text="С учётом % выкупа"
            position="bottom"
            delay={300}
            className="!flex !items-center !justify-center"
            textWrap
          >
            <span>Необходимо</span>
          </InfoTooltip>
        ),
        meta: {
          thClassName: remainsGroupThClassName,
          tooltipText: true,
          headerLabel: 'Необходимо',
        },
        columns: [
          columnHelper.accessor('requiredCount', {
            id: 'remains_required',
            header: ({ table }) => formatPieces(table.options.meta?.totals?.requiredCount ?? 0),
            size: WIDTHS.SM + SORT_ICON_COLUMN_WIDTH,
            meta: {
              showSortIcon: true,
              thClassName: remainsLeafThClassName,
              tdClassName: getRemainsRequiredTdClassName,
              headerLabel: 'Необходимо',
              getExportValue: (cell) => String(cell.getValue() ?? ''),
            },
            cell: ({ getValue }) => (
              <span className={CENTER_CELL_CLASS}>{formatPieces(getValue())}</span>
            ),
          }),
        ],
      }),
      columnHelper.group({
        id: 'remains_to_delivery_group',
        header: () => (
          <InfoTooltip
            text="Добавляет +30% к необходимому количеству"
            position="bottom"
            delay={300}
            height={58}
            className="!flex !items-center !justify-center !min-w-38.5"
            contentClassName="!flex !flex-col !w-full !items-center !justify-center !text-center !leading-[120%]"
            textWrap
          >
            <span>К поставке</span>
          </InfoTooltip>
        ),
        meta: {
          thClassName: remainsGroupThWithRightBorder,
          tooltipText: true,
          headerLabel: 'К поставке',
        },
        columns: [
          columnHelper.accessor('toSupply', {
            id: 'remains_to_delivery',
            header: ({ table }) => formatPieces(table.options.meta?.totals?.toSupply ?? 0),
            size: WIDTHS.SM + SORT_ICON_COLUMN_WIDTH,
            meta: {
              showSortIcon: true,
              thClassName: remainsLeafThWithRightBorder,
              tdClassName: getRemainsToDeliveryTdClassName,
              headerLabel: 'К поставке',
              getExportValue: (cell) => String(cell.getValue() ?? ''),
            },
            cell: ({ getValue }) => (
              <span className={CENTER_CELL_CLASS}>{formatPieces(getValue())}</span>
            ),
          }),
        ],
      }),
    ],
  }),
];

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
  columns: remainsCalculationBlockColumns as ColumnDef<MonthlyPlanningRow>[],
};
