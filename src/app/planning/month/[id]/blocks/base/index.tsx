import type { ColumnDef } from '@tanstack/react-table';
import clsx from 'clsx';
import ProductCell from '../../ui/cells/ProductCell';
import AbcAnalysisCell from '../../ui/cells/AbcAnalysisCell';
import StrategyCell from '../../ui/cells/StrategyCell';
import SeasonPlanCheckboxCell from '../../ui/cells/SeasonPlanCheckboxCell';
import ClusterCell from '../../ui/cells/ClusterCell';
import RequestedPositionCell from '../../ui/cells/RequestedPositionCell';
import InfoTooltip from '@/shared/ui/tooltip/InfoTooltip';
import { columnHelper, WIDTHS } from '../utils';
import { getAbcColor } from '../../model/AbcCategory';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import type { PlanningTableBlock } from '../types';

const thLavenderBase = clsx(
  '!bg-lavender !font-medium !font-sans border-b border-gray-600 leading-[120%]',
);

const commonThClassNameWithRightBorder = clsx(thLavenderBase, 'border-r border-gray-600');

const abcAnalysisThClassName = clsx(
  thLavenderBase,
  'text-sm text-center tracking-normal [&_.flex-1]:max-w-17.25',
);

export const baseBlockColumns = [
  columnHelper.accessor('nmId', {
    id: 'nm_id',
    header: '',
    size: 0,
    enableHiding: true,
    meta: {
      thClassName: 'hidden',
      tdClassName: 'hidden',
    },
    cell: () => null,
  }),
  columnHelper.accessor((row): string => `${row.productTitle || ''} ${row.vendorCode || ''}`, {
    id: 'product',
    header: 'Товар',
    size: WIDTHS.XL5,
    enableHiding: true,
    cell: ({ row }) => <ProductCell row={row} />,
    meta: {
      thClassName: clsx(thLavenderBase),
      tdClassName: clsx('bg-white'),
      disableCellSelection: true,
      disableMouseCellSelection: true,
      showSortIcon: true,
      getExportValue: (cell) => {
        const row = cell.row.original as MonthlyPlanningRow;
        return `${row.productTitle || ''} ${row.vendorCode || ''}`.trim();
      },
    },
  }),
  columnHelper.accessor('abcCategory', {
    id: 'abc_category',
    header: 'ABC анализ 30Д',
    size: WIDTHS.XL,
    cell: (ctx) => <AbcAnalysisCell row={ctx.row} />,
    meta: {
      thClassName: abcAnalysisThClassName,
      tdClassName: (row: MonthlyPlanningRow) => getAbcColor(row.abcCategory),
      showSortIcon: true,
      getExportValue: (cell) => {
        const row = cell.row.original as MonthlyPlanningRow;
        return row.abcCategory ?? '';
      },
    },
  }),
  columnHelper.accessor('strategy', {
    id: 'strategy',
    header: 'Стратегия',
    size: WIDTHS.XL,
    cell: (ctx) => <StrategyCell row={ctx.row} />,
    enableSorting: false,
    meta: {
      thClassName: clsx(thLavenderBase),
      tdClassName: clsx('bg-white'),
      disableCellSelection: true,
      disableMouseCellSelection: true,
      getExportValue: (cell) => {
        const row = cell.row.original as MonthlyPlanningRow;
        return row.strategy ?? '';
      },
    },
  }),
  columnHelper.accessor('fromSeasonPlan', {
    id: 'from_season_plan',
    header: 'Взять из Плана сезона',
    size: WIDTHS.XXSM,
    cell: (ctx) => <SeasonPlanCheckboxCell row={ctx.row} />,
    meta: {
      thClassName: commonThClassNameWithRightBorder,
      tdClassName: clsx('bg-white border-r border-gray-600'),
      disableCellSelection: true,
      disableMouseCellSelection: true,
      getExportValue: (cell) => {
        const row = cell.row.original as MonthlyPlanningRow;
        return row.fromSeasonPlan ? '1' : '0';
      },
    },
  }),
  columnHelper.accessor('mainCluster', {
    id: 'main_cluster',
    header: () => (
      <InfoTooltip
        text='Берется из вкладки "Справочный лист nmid", столбец D'
        position="bottom"
        delay={300}
        className="!flex !items-center !justify-center"
        textWrap
      >
        <span>Главный кластер</span>
      </InfoTooltip>
    ),
    size: WIDTHS.XL5,
    enableSorting: false,
    meta: {
      thClassName: clsx(thLavenderBase),
      tdClassName: clsx('bg-white'),
      disableCellSelection: true,
      disableMouseCellSelection: true,
      headerLabel: 'Главный кластер',
      getExportValue: (cell) => {
        const row = cell.row.original as MonthlyPlanningRow;
        return row.mainCluster ?? '';
      },
    },
    cell: (ctx) => <ClusterCell row={ctx.row} table={ctx.table} />,
  }),
  columnHelper.accessor(
    (row): number | null => {
      const { searchPositions, mainCluster } = row;
      const clusters = row.clusters ?? row.cluster_options;
      if (!searchPositions?.length || !clusters?.length || mainCluster == null) return null;
      const index = clusters.indexOf(mainCluster);
      if (index < 0 || index >= searchPositions.length) return null;
      return searchPositions[index];
    },
    {
      id: 'search_positions',
      header: () => (
        <InfoTooltip
          text="Занимаемое место в органике и рекламе"
          position="bottom"
          delay={300}
          className="!flex !items-center !justify-center"
          textWrap
        >
          <span className="whitespace-pre-line">
            Позиция{'\n'}по{'\n'}запросу
          </span>
        </InfoTooltip>
      ),
      size: WIDTHS.XSM,
      meta: {
        thClassName: commonThClassNameWithRightBorder,
        tdClassName: clsx('bg-gray-light', 'border-r border-gray-600'),
        headerLabel: 'Позиция по запросу',
        getExportValue: (cell) => {
          const raw = cell.getValue();
          return raw == null ? '' : String(raw);
        },
      },
      cell: (ctx) => <RequestedPositionCell row={ctx.row} />,
    },
  ),
];

export const baseBlock: PlanningTableBlock<MonthlyPlanningRow> = {
  id: 'base',
  columns: baseBlockColumns as ColumnDef<MonthlyPlanningRow>[],
};
