import type { ColumnDef } from '@tanstack/react-table';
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

const commonThClassName =
  '!bg-lavender !font-medium !font-sans border-b border-gray-600 leading-[120%]';
const commonThClassNameWithRightBorder =
  '!bg-lavender !font-medium !font-sans border-b border-r border-gray-600 leading-[120%]';
const abcAnalysisThClassName =
  '!bg-lavender !font-medium !font-sans border-b border-gray-600 leading-[120%] font-medium text-sm text-center tracking-normal [&_.flex-1]:max-w-17.25';

export const baseBlockColumns = [
  columnHelper.accessor('nm_id', {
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
      tdClassName: 'bg-white border-r border-gray-600',
    },
  }),
  columnHelper.accessor('main_cluster', {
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
    header: () => (
      <InfoTooltip
        text="Занимаемое место в органике и рекламе"
        position="bottom"
        delay={300}
        className="!flex !items-center !justify-center"
        textWrap
      >
        <span>Позиция по запросу</span>
      </InfoTooltip>
    ),
    size: WIDTHS.XSM,
    meta: {
      thClassName: commonThClassNameWithRightBorder,
      tdClassName: 'bg-gray-light border-r border-gray-600',
    },
    cell: (ctx) => <RequestedPositionCell row={ctx.row} />,
  }),
];

export const baseBlock: PlanningTableBlock<MonthlyPlanningRow> = {
  id: 'base',
  columns: baseBlockColumns as ColumnDef<MonthlyPlanningRow>[],
};
