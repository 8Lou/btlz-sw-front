import type { ColumnDef } from '@tanstack/react-table';
import ProductCell from '../../ui/cells/ProductCell';
import AbcAnalysisCell from '../../ui/cells/AbcAnalysisCell';
import StrategyCell from '../../ui/cells/StrategyCell';
import SeasonPlanCheckboxCell from '../../ui/cells/SeasonPlanCheckboxCell';
import ClusterCell from '../../ui/cells/ClusterCell';
import RequestedPositionCell from '../../ui/cells/RequestedPositionCell';
import { columnHelper, WIDTHS } from '../../columns/utils';
import { getAbcColor } from '../../model/AbcCategory';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import type { PlanningTableBlock } from '../types';

const commonThClassName =
  '!bg-[#EFEDF6] font-medium border-b border-[#78829D] leading-[120%]';
const commonThClassNameWithRightBorder =
  '!bg-[#EFEDF6] font-medium border-b border-r border-[#78829D] leading-[120%]';
const abcAnalysisThClassName =
  '!bg-[#EFEDF6] font-medium border-b border-[#78829D] leading-[120%] font-[500] text-[14px] text-center tracking-[0%] [&_.flex-1]:max-w-[69px]';

export const baseBlockColumns = [
  columnHelper.accessor(
    (row): string => `${row.product_title || ''} ${row.product_description || ''}`,
    {
      id: 'product',
      header: 'Товар',
      size: WIDTHS.XL5,
      cell: ({ row }) => <ProductCell row={row} />,
      meta: {
        thClassName: commonThClassName,
        tdClassName: 'bg-white',
      },
    },
  ),
  columnHelper.accessor('abc_category', {
    id: 'abc_category',
    header: 'ABC анализ 30Д',
    size: WIDTHS.XL,
    cell: (ctx) => <AbcAnalysisCell row={ctx.row} />,
    meta: {
      thClassName: abcAnalysisThClassName,
      tdClassName: (row: MonthlyPlanningRow) => getAbcColor(row.abc_category),
    },
  }),
  columnHelper.accessor('strategy', {
    id: 'strategy',
    header: 'Стратегия',
    size: WIDTHS.XL,
    cell: (ctx) => <StrategyCell row={ctx.row} />,
    enableSorting: false,
    meta: {
      thClassName: commonThClassName,
      tdClassName: 'bg-white',
    },
  }),
  columnHelper.accessor('from_season_plan', {
    id: 'from_season_plan',
    header: 'Взять из Плана сезона',
    size: WIDTHS.XXSM,
    cell: (ctx) => <SeasonPlanCheckboxCell row={ctx.row} />,
    meta: {
      thClassName: commonThClassNameWithRightBorder,
      tdClassName: 'bg-white border-r border-[#78829D]',
    },
  }),
  columnHelper.accessor('main_cluster', {
    id: 'main_cluster',
    header: 'Главный кластер',
    size: WIDTHS.XL5,
    enableSorting: false,
    meta: {
      thClassName: commonThClassName,
      tdClassName: 'bg-white',
    },
    cell: (ctx) => <ClusterCell row={ctx.row} table={ctx.table} />,
  }),
  columnHelper.accessor((row): number | null => {
    const { search_positions, main_cluster } = row;
    const clusters = row.clusters ?? row.cluster_options;
    if (!search_positions?.length || !clusters?.length || main_cluster == null)
      return null;
    const index = clusters.indexOf(main_cluster);
    if (index < 0 || index >= search_positions.length) return null;
    return search_positions[index];
  }, {
    id: 'search_positions',
    header: 'Позиция по запросу',
    size: WIDTHS.XSM,
    meta: {
      thClassName: commonThClassNameWithRightBorder,
      tdClassName: 'bg-[#F9F9F9] border-r border-[#78829D]',
    },
    cell: (ctx) => <RequestedPositionCell row={ctx.row} />,
  }),
];

export const baseBlock: PlanningTableBlock<MonthlyPlanningRow> = {
  id: 'base',
  columns: baseBlockColumns as ColumnDef<MonthlyPlanningRow>[],
};
