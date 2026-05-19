'use client';

import { type WbJamRowDto } from '@/api/model/wb-jam.types';
import {
  getJamAveragePositionStyle,
  getJamAdvPotentialStyle,
  getJamDrrStyle,
  getJamCardConvStyle,
  getJamClicksStyle,
  getJamClusterCoverageStyle,
  getJamAdvPercentStyle,
  getJamPercentilePositiveStyle,
  getJamPositiveMidpointStyle,
  getJamViewsStyle,
  getJamCpmStyle,
  getJamCpcStyle,
} from '@/app/jam/[id]/formatters';
import { JamClusterColumnHeader } from '@/app/jam/[id]/ui/JamClusterColumnHeader';
import {
  getNumericColumnMaximums,
  getNumericColumnMinMaxPercentileUpper,
} from '@/shared/lib/table';
import SortIcon from '@/shared/ui/table/SortIcon';
import { createTableGapColumn } from '@/shared/ui/table';
import {
  formatCurrencyRubNullable,
  formatFractionPercentNullable,
  formatNumber,
  formatNumberNullable,
} from '@/utils/format';
import { type ColumnDef, type Table } from '@tanstack/react-table';
import clsx from 'clsx';
import type { MouseEvent } from 'react';
import { CopyButton } from '@/shared/ui/copy-button';
import { TruncatedTextWithTooltip } from '@/shared/ui/tooltip';

export const JAM_CLUSTER_COLUMN_ID = 'cluster';

const summaryThClassName =
  '!h-7.5 !bg-green-50 !p-0 !text-sm !font-medium !text-black border-b border-b-gray-500';
const generalThClassName = '!h-15 shadow-none border-l! border-gray-300!';
const commonThClassName = clsx(generalThClassName, 'bg-green-100');
const campaignSummaryThClassName =
  '!h-7.5 !bg-cream-50 !p-0 !text-sm !font-medium !text-black border-b border-b-gray-500';
const campaignThClassName = clsx(generalThClassName, '!bg-cream-100');
const commonTdClassName = 'bg-gray-100';
const textActive = '!text-secondary-active';
// Тёмная разделяющая линия между блоками (MAX CPM ↔ CPC, MAX CPC ↔ Цена корзины,
// MAX корзины ↔ Цена заказа) — клиентский запрос на визуальное группирование.
const sectionDividerClassName = 'border-l! border-l-gray-600!';
const potentialThClassName = clsx(generalThClassName, '!bg-peach-200');
const potentialSummaryThClassName =
  '!h-7.5 !bg-peach-100 !p-0 !text-sm !font-medium !text-black border-b border-b-gray-500';

const formatNullableCellValue = (
  value: number | null | undefined,
  formatter: (value: number) => string,
) => {
  if (value === null || value === undefined) {
    return '—';
  }

  return formatter(value);
};

const renderSortableGroupHeader = (title: string, columnId: string, table: Table<WbJamRowDto>) => {
  const column = table.getColumn(columnId);
  const sortState = column?.getIsSorted() || 'none';
  const sortHandler = column?.getToggleSortingHandler();

  return (
    <div
      className="flex h-full w-full cursor-pointer select-none items-center justify-center"
      onClick={sortHandler}
      role="button"
      tabIndex={0}
      aria-label={`Sort by ${title}`}
    >
      <div className="flex-1 whitespace-pre-line text-center">{title}</div>
      <div className="pr-1">
        <SortIcon width={14} height={14} sortState={sortState} />
      </div>
    </div>
  );
};

export function getJamColumns(rows: WbJamRowDto[]): ColumnDef<WbJamRowDto>[] {
  const {
    maxImpressions,
    maxTotalOpenCard,
    maxTotalAddToCart,
    maxSalesPercent,
    maxClicksPotential,
    maxOrdersPotential,
    maxProfitPotential,
  } = getNumericColumnMaximums(rows, {
    maxImpressions: (row) => row.impressions,
    maxTotalOpenCard: (row) => row.totalOpenCard,
    maxTotalAddToCart: (row) => row.totalAddToCart,
    maxSalesPercent: (row) => row.salesPercent,
    maxClicksPotential: (row) => row.clicksPotential,
    maxOrdersPotential: (row) => row.ordersPotential,
    maxProfitPotential: (row) => row.profitPotential,
  });
  const totalOrdersScale = getNumericColumnMinMaxPercentileUpper(rows, (row) => row.totalOrders, {
    gradientScalePercentile: 50,
    excludeZero: true,
  });
  const advPotentialScale = getNumericColumnMinMaxPercentileUpper(rows, (row) => row.advPotential);
  const metricsGapColumn = createTableGapColumn<WbJamRowDto>('metrics_gap', {
    borderClassName: 'border-x! border-gray-600!',
  });
  const rightEdgeGapColumn = createTableGapColumn<WbJamRowDto>('right_edge_gap', {
    borderClassName: 'border-l! border-l-gray-600!',
  });

  return [
    {
      id: JAM_CLUSTER_COLUMN_ID,
      accessorKey: 'textCluster',
      enableSorting: false,
      size: 300,
      meta: {
        thClassName: '!p-0 !items-stretch !cursor-default border-r! border-r-gray-400! !bg-white',
        tdClassName: '!bg-gray-100 !p-0 justify-start',
        spanAllRows: true,
      },
      header: () => <JamClusterColumnHeader />,
      cell: ({ row, table }) => {
        const searchQuery = row.original.textCluster ?? '';

        const handleClick = (e: MouseEvent) => {
          if (e.shiftKey) {
            row.toggleSelected();

            return;
          }

          const isSelected = row.getIsSelected();

          table.resetRowSelection();

          if (!isSelected) {
            row.toggleSelected(true);
          }
        };

        return (
          <div
            className="group flex h-full w-full items-start gap-1 px-3 py-2 text-sm text-gray-900"
            onClick={handleClick}
          >
            <div className="min-w-0 flex-1">
              <TruncatedTextWithTooltip text={searchQuery || '—'} className="line-clamp-1" />
            </div>

            {searchQuery && (
              <div
                className="shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
                onClick={(e) => e.stopPropagation()}
                onMouseDown={(e) => e.stopPropagation()}
              >
                <CopyButton textToCopy={searchQuery} className="mt-0.5" />
              </div>
            )}
          </div>
        );
      },
    },
    {
      id: 'totalFrequency_group',
      header: ({ table }) =>
        renderSortableGroupHeader('Частота\n за период', 'totalFrequency', table),
      meta: {
        thClassName: commonThClassName,
        tooltipText: 'Общая частота кластера (количество показов в WB) за выбранный выше период',
      },
      columns: [
        {
          accessorKey: 'totalFrequency',
          id: 'totalFrequency',
          header: ({ table }) =>
            formatNullableCellValue(
              table.options.meta?.summary?.totalFrequency,
              formatNumberNullable,
            ),
          size: 100,
          meta: {
            thClassName: summaryThClassName,
            tdClassName: commonTdClassName,
          },
          cell: ({ row }) => formatNullableCellValue(row.original.totalFrequency, formatNumber),
        },
      ],
    },
    {
      id: 'coveragePerc_group',
      header: ({ table }) => renderSortableGroupHeader('% охвата\nкластера', 'coveragePerc', table),
      meta: {
        thClassName: commonThClassName,
        tooltipText:
          'Процент показов товара по определенному кластеру за период, от общей частоты кластера на ВБ',
      },
      columns: [
        {
          accessorKey: 'coveragePerc',
          id: 'coveragePerc',
          header: ({ table }) =>
            formatNullableCellValue(
              table.options.meta?.summary?.coveragePerc,
              formatFractionPercentNullable,
            ),
          size: 100,
          meta: {
            thClassName: summaryThClassName,
            tdClassName: commonTdClassName,
            tdStyles: (row) => getJamClusterCoverageStyle(row.coveragePerc),
          },
          cell: ({ row }) =>
            formatNullableCellValue(row.original.coveragePerc, formatFractionPercentNullable),
        },
      ],
    },
    {
      id: 'weightedAveragePosition_group',
      header: ({ table }) =>
        renderSortableGroupHeader('Средняя\nпозиция', 'weightedAveragePosition', table),
      meta: {
        thClassName: commonThClassName,
        tooltipText: 'Средняя позиция на крайние 3 дня выбранного периода',
      },
      columns: [
        {
          accessorKey: 'weightedAveragePosition',
          id: 'weightedAveragePosition',
          header: ({ table }) =>
            formatNullableCellValue(
              table.options.meta?.summary?.weightedAveragePosition,
              formatNumberNullable,
            ),
          size: 100,
          meta: {
            thClassName: summaryThClassName,
            tdClassName: commonTdClassName,
            tdStyles: (row) => getJamAveragePositionStyle(row.weightedAveragePosition),
          },
          cell: ({ row }) =>
            formatNullableCellValue(row.original.weightedAveragePosition, formatNumberNullable),
        },
      ],
    },
    {
      ...metricsGapColumn,
      meta: {
        ...metricsGapColumn.meta,
        spanAllRows: true,
      },
    },
    {
      id: 'impressions_group',
      header: ({ table }) => renderSortableGroupHeader('Показы\nза период', 'impressions', table),
      meta: {
        thClassName: commonThClassName,
        tooltipText: 'Количество показов за выбранный период по конкретным кластерам',
      },
      columns: [
        {
          accessorKey: 'impressions',
          id: 'impressions',
          header: ({ table }) =>
            formatNullableCellValue(table.options.meta?.summary?.impressions, formatNumberNullable),
          size: 100,
          meta: {
            thClassName: summaryThClassName,
            tdClassName: commonTdClassName,
            tdStyles: (row) => getJamViewsStyle(row.impressions, maxImpressions),
          },
          cell: ({ row }) =>
            formatNullableCellValue(row.original.impressions, formatNumberNullable),
        },
      ],
    },
    {
      id: 'totalOpenCard_group',
      header: ({ table }) => renderSortableGroupHeader('Клики\nобщие', 'totalOpenCard', table),
      meta: {
        thClassName: commonThClassName,
        tooltipText: 'Общее количество кликов по кластерам, на основе Джема, за выбранный период',
      },
      columns: [
        {
          accessorKey: 'totalOpenCard',
          id: 'totalOpenCard',
          header: ({ table }) =>
            formatNullableCellValue(
              table.options.meta?.summary?.totalOpenCard,
              formatNumberNullable,
            ),
          size: 100,
          meta: {
            thClassName: summaryThClassName,
            tdClassName: commonTdClassName,
            tdStyles: (row) => getJamClicksStyle(row.totalOpenCard, maxTotalOpenCard),
          },
          cell: ({ row }) =>
            formatNullableCellValue(row.original.totalOpenCard, formatNumberNullable),
        },
      ],
    },
    {
      id: 'openToCartConvJam_group',
      header: ({ table }) =>
        renderSortableGroupHeader('Конв.\nв корзину', 'openToCartConvJam', table),
      meta: {
        thClassName: commonThClassName,
        tooltipText: 'Формула: Корзины / Клики общие',
      },
      columns: [
        {
          accessorKey: 'openToCartConvJam',
          id: 'openToCartConvJam',
          header: ({ table }) =>
            formatNullableCellValue(table.options.meta?.summary?.openToCartConvJam, (value) =>
              formatFractionPercentNullable(value, 2),
            ),
          size: 100,
          meta: {
            thClassName: summaryThClassName,
            tdClassName: commonTdClassName,
          },
          cell: ({ row }) =>
            formatNullableCellValue(row.original.openToCartConvJam, (value) =>
              formatFractionPercentNullable(value, 2),
            ),
        },
      ],
    },
    {
      id: 'totalAddToCart_group',
      header: ({ table }) => renderSortableGroupHeader('Корзин,\nшт', 'totalAddToCart', table),
      meta: {
        thClassName: commonThClassName,
        tooltipText: 'Общее количество корзин по кластерам, на основе Джема, за выбранный период',
      },
      columns: [
        {
          accessorKey: 'totalAddToCart',
          id: 'totalAddToCart',
          header: ({ table }) =>
            formatNullableCellValue(
              table.options.meta?.summary?.totalAddToCart,
              formatNumberNullable,
            ),
          size: 100,
          meta: {
            thClassName: summaryThClassName,
            tdClassName: commonTdClassName,
            tdStyles: (row) => getJamViewsStyle(row.totalAddToCart, maxTotalAddToCart),
          },
          cell: ({ row }) =>
            formatNullableCellValue(row.original.totalAddToCart, formatNumberNullable),
        },
      ],
    },
    {
      id: 'cardToOrderConvJam_group',
      header: ({ table }) =>
        renderSortableGroupHeader('Конв.\nв заказ', 'cardToOrderConvJam', table),
      meta: {
        thClassName: commonThClassName,
        tooltipText: 'Формула: Заказы / Корзины',
      },
      columns: [
        {
          accessorKey: 'cardToOrderConvJam',
          id: 'cardToOrderConvJam',
          header: ({ table }) =>
            formatNullableCellValue(table.options.meta?.summary?.cardToOrderConvJam, (value) =>
              formatFractionPercentNullable(value, 2),
            ),
          size: 100,
          meta: {
            thClassName: summaryThClassName,
            tdClassName: commonTdClassName,
          },
          cell: ({ row }) =>
            formatNullableCellValue(row.original.cardToOrderConvJam, (value) =>
              formatFractionPercentNullable(value, 2),
            ),
        },
      ],
    },
    {
      id: 'totalOrders_group',
      header: ({ table }) => renderSortableGroupHeader('Заказали,\nшт', 'totalOrders', table),
      meta: {
        thClassName: commonThClassName,
        tooltipText: 'Общее количество заказов по кластерам, на основе Джема, за выбранный период',
      },
      columns: [
        {
          accessorKey: 'totalOrders',
          id: 'totalOrders',
          header: ({ table }) =>
            formatNullableCellValue(table.options.meta?.summary?.totalOrders, formatNumberNullable),
          size: 100,
          meta: {
            thClassName: summaryThClassName,
            tdClassName: commonTdClassName,
            tdStyles: (row) =>
              getJamPercentilePositiveStyle(row.totalOrders, { ...totalOrdersScale, min: 0 }),
          },
          cell: ({ row }) =>
            formatNullableCellValue(row.original.totalOrders, formatNumberNullable),
        },
      ],
    },
    {
      id: 'salesPercent_group',
      header: ({ table }) => renderSortableGroupHeader('% Продаж', 'salesPercent', table),
      meta: {
        thClassName: commonThClassName,
        tooltipText: 'Доля продаж по каждому отдельному запросу от общего количества заказов',
      },
      columns: [
        {
          accessorKey: 'salesPercent',
          id: 'salesPercent',
          header: '',
          size: 100,
          meta: {
            thClassName: summaryThClassName,
            tdClassName: commonTdClassName,
            tdStyles: (row) => getJamViewsStyle(row.salesPercent, maxSalesPercent),
          },
          cell: ({ row }) =>
            formatNullableCellValue(row.original.salesPercent, (value) =>
              formatFractionPercentNullable(value, 2),
            ),
        },
      ],
    },
    {
      id: 'cartConvJam_group',
      header: ({ table }) => renderSortableGroupHeader('Конв.\nкарточки', 'cartConvJam', table),
      meta: {
        thClassName: commonThClassName,
        tooltipText: `Формула: Заказы / Клики общие\n
          🔴 Красным горят конверсии, которые сильно снижают общую конверсию карточки товара\n 
          🟢 Зеленым горят конверсии, которые выше вашей средней конверсии, при этом % охвата кластера не высокий`,
      },
      columns: [
        {
          accessorKey: 'cartConvJam',
          id: 'cartConvJam',
          header: ({ table }) =>
            formatNullableCellValue(table.options.meta?.summary?.cartConvJam, (value) =>
              formatFractionPercentNullable(value, 2),
            ),
          size: 100,
          meta: {
            thClassName: summaryThClassName,
            tdClassName: commonTdClassName,
            tdStyles: (row, table) =>
              getJamCardConvStyle(
                row.cartConvJam,
                table.options.meta?.summary?.cartConvJam,
                row.coveragePerc,
              ),
          },
          cell: ({ row }) =>
            formatNullableCellValue(row.original.cartConvJam, (value) =>
              formatFractionPercentNullable(value, 2),
            ),
        },
      ],
    },
    {
      ...metricsGapColumn,
      id: 'campaign_gap',
      meta: {
        ...metricsGapColumn.meta,
        spanAllRows: true,
      },
    },
    {
      id: 'totalViews_group',
      header: ({ table }) => renderSortableGroupHeader('Показы РК', 'totalViews', table),
      meta: {
        thClassName: campaignThClassName,
        tooltipText: 'Показы в рекламных кампаниях по кластерам за выбранный период',
      },
      columns: [
        {
          accessorKey: 'totalViews',
          id: 'totalViews',
          header: ({ table }) =>
            formatNullableCellValue(table.options.meta?.summary?.totalViews, formatNumberNullable),
          size: 100,
          meta: {
            thClassName: campaignSummaryThClassName,
            tdClassName: commonTdClassName,
          },
          cell: ({ row }) => formatNullableCellValue(row.original.totalViews, formatNumberNullable),
        },
      ],
    },
    {
      id: 'totalClicks_group',
      header: ({ table }) => renderSortableGroupHeader('Клики РК', 'totalClicks', table),
      meta: {
        thClassName: campaignThClassName,
        tooltipText: 'Клики в рекламных кампаниях по кластерам за выбранный период',
      },
      columns: [
        {
          accessorKey: 'totalClicks',
          id: 'totalClicks',
          header: ({ table }) =>
            formatNullableCellValue(table.options.meta?.summary?.totalClicks, formatNumberNullable),
          size: 100,
          meta: {
            thClassName: campaignSummaryThClassName,
            tdClassName: commonTdClassName,
          },
          cell: ({ row }) =>
            formatNullableCellValue(row.original.totalClicks, formatNumberNullable),
        },
      ],
    },
    {
      id: 'cpcAdv_group',
      header: ({ table }) => renderSortableGroupHeader('СРС РК', 'cpcAdv', table),
      meta: {
        thClassName: campaignThClassName,
        tooltipText: 'Цена клика в рекламной кампании',
      },
      columns: [
        {
          accessorKey: 'cpcAdv',
          id: 'cpcAdv',
          header: ({ table }) =>
            formatNullableCellValue(table.options.meta?.summary?.cpcAdv, (value) =>
              formatCurrencyRubNullable(value, 0, 2),
            ),
          size: 100,
          meta: {
            thClassName: campaignSummaryThClassName,
            tdClassName: commonTdClassName,
          },
          cell: ({ row }) =>
            formatNullableCellValue(row.original.cpcAdv, (value) =>
              formatCurrencyRubNullable(value, 0, 2),
            ),
        },
      ],
    },
    {
      id: 'ctr_group',
      header: ({ table }) => renderSortableGroupHeader('CTR', 'ctr', table),
      meta: {
        thClassName: campaignThClassName,
        tooltipText: 'Конверсия из показа в клик, в рекламной кампании',
      },
      columns: [
        {
          accessorKey: 'ctr',
          id: 'ctr',
          header: ({ table }) =>
            formatNullableCellValue(table.options.meta?.summary?.ctr, (value) =>
              formatFractionPercentNullable(value, 2),
            ),
          size: 100,
          meta: {
            thClassName: campaignSummaryThClassName,
            tdClassName: commonTdClassName,
            tdStyles: (row) => getJamViewsStyle(row.ctr, 0.1),
          },
          cell: ({ row }) =>
            formatNullableCellValue(row.original.ctr, (value) =>
              formatFractionPercentNullable(value, 2),
            ),
        },
      ],
    },
    {
      id: 'totalSum_group',
      header: ({ table }) => renderSortableGroupHeader('Затраты РК', 'totalSum', table),
      meta: {
        thClassName: campaignThClassName,
        tooltipText: 'Сумма расходов по кластерам в рекламной кампании',
      },
      columns: [
        {
          accessorKey: 'totalSum',
          id: 'totalSum',
          header: ({ table }) =>
            formatNullableCellValue(table.options.meta?.summary?.totalSum, (value) =>
              formatCurrencyRubNullable(value, 0, 0),
            ),
          size: 100,
          meta: {
            thClassName: campaignSummaryThClassName,
            tdClassName: commonTdClassName,
          },
          cell: ({ row }) =>
            formatNullableCellValue(row.original.totalSum, (value) =>
              formatCurrencyRubNullable(value, 0, 0),
            ),
        },
      ],
    },
    {
      id: 'drr_group',
      header: ({ table }) => renderSortableGroupHeader('ДРР', 'drr', table),
      meta: {
        thClassName: campaignThClassName,
        tooltipText: 'Доля рекламных расходов, от заказов по цене до СПП',
      },
      columns: [
        {
          accessorKey: 'drr',
          id: 'drr',
          header: ({ table }) =>
            formatNullableCellValue(table.options.meta?.summary?.drr, (value) =>
              formatFractionPercentNullable(value, 2),
            ),
          size: 100,
          meta: {
            thClassName: campaignSummaryThClassName,
            tdClassName: commonTdClassName,
            tdStyles: (row) => getJamDrrStyle(row.drr),
          },
          cell: ({ row }) =>
            formatNullableCellValue(row.original.drr, (value) =>
              formatFractionPercentNullable(value, 2),
            ),
        },
      ],
    },
    {
      id: 'advPercent_group',
      header: ({ table }) => renderSortableGroupHeader('% РК', 'advPercent', table),
      meta: {
        thClassName: campaignThClassName,
        tooltipText:
          '% Показов в рекламной кампании по кластеру, по отношению ко всем показам по кластеру',
      },
      columns: [
        {
          accessorKey: 'advPercent',
          id: 'advPercent',
          header: ({ table }) =>
            formatNullableCellValue(table.options.meta?.summary?.advPercent, (value) =>
              formatFractionPercentNullable(value, 0),
            ),
          size: 100,
          meta: {
            thClassName: campaignSummaryThClassName,
            tdClassName: commonTdClassName,
            tdStyles: (row) => getJamAdvPercentStyle(row.advPercent),
          },
          cell: ({ row }) =>
            formatNullableCellValue(row.original.advPercent, (value) =>
              formatFractionPercentNullable(value, 0),
            ),
        },
      ],
    },
    {
      ...metricsGapColumn,
      id: 'campaign_gap_2',
      meta: {
        ...metricsGapColumn.meta,
        spanAllRows: true,
      },
    },
    {
      id: 'cpmApi_group',
      header: ({ table }) => renderSortableGroupHeader('CPM', 'cpmApi', table),
      meta: {
        thClassName: campaignThClassName,
        tooltipText:
          'Актуальный СРМ в рекламной кампании по поиску только Ручной ставки, где есть возможность менять ставки СРМ по каждому кластеру',
      },
      columns: [
        {
          accessorKey: 'cpmApi',
          id: 'cpmApi',
          header: '',
          size: 100,
          meta: {
            thClassName: campaignSummaryThClassName,
            tdClassName: commonTdClassName,
            tdStyles: (row) => getJamCpmStyle(row.cpmApi, row.maxCpm),
          },
          cell: ({ row }) =>
            formatNullableCellValue(row.original.cpmApi, (value) =>
              formatCurrencyRubNullable(value, 0, 0),
            ),
        },
      ],
    },
    {
      id: 'maxCpm_group',
      header: ({ table }) => renderSortableGroupHeader('MAX\n CPM', 'maxCpm', table),
      meta: {
        thClassName: clsx(campaignThClassName, textActive),
        tooltipText: `Расчётная максимальная цена за 1000 показов, при которой товар будет работать в 0.\n
          Превышаете показатель - работаете в минус.\n
          Показатель динамичен и рассчитывается ежедневно, с учётом конверсий, % выкупа, % рк и других показателей`,
      },
      columns: [
        {
          accessorKey: 'maxCpm',
          id: 'maxCpm',
          header: '',
          size: 100,
          meta: {
            thClassName: clsx(campaignSummaryThClassName, textActive),
            tdClassName: clsx(commonTdClassName, textActive),
          },
          cell: ({ row }) =>
            formatNullableCellValue(row.original.maxCpm, (value) =>
              formatCurrencyRubNullable(value, 0, 0),
            ),
        },
      ],
    },
    {
      id: 'cpcGeneral_group',
      header: ({ table }) => renderSortableGroupHeader('CPC\n общий', 'cpcGeneral', table),
      meta: {
        thClassName: clsx(campaignThClassName, sectionDividerClassName),
        tooltipText: `Цена клика, учитывающая весь трафик: и с рекламной кампании, и с органики.\n
          Расходы по кластеру / Общие клики`,
      },
      columns: [
        {
          accessorKey: 'cpcGeneral',
          id: 'cpcGeneral',
          header: ({ table }) =>
            formatNullableCellValue(table.options.meta?.summary?.cpcGeneral, (value) =>
              formatCurrencyRubNullable(value, 2, 2),
            ),
          size: 100,
          meta: {
            thClassName: clsx(campaignSummaryThClassName, sectionDividerClassName),
            tdClassName: clsx(commonTdClassName, sectionDividerClassName),
            tdStyles: (row) => getJamCpcStyle(row.cpcGeneral, row.maxCpcAdjusted),
          },
          cell: ({ row }) =>
            formatNullableCellValue(row.original.cpcGeneral, (value) =>
              formatCurrencyRubNullable(value, 2, 2),
            ),
        },
      ],
    },
    {
      id: 'maxCpcAdjusted_group',
      header: ({ table }) => renderSortableGroupHeader('MAX\n CPC', 'maxCpcAdjusted', table),
      meta: {
        thClassName: clsx(campaignThClassName, textActive),
        tooltipText: `Расчётная максимальная цена клика, при которой товар будет работать в 0.\n
          Превышаете показатель - работаете в минус.\n
          Показатель динамичен и рассчитывается ежедневно, с учётом конверсий, % выкупа, % рк и других показателей`,
      },
      columns: [
        {
          accessorKey: 'maxCpcAdjusted',
          id: 'maxCpcAdjusted',
          header: ({ table }) =>
            formatNullableCellValue(table.options.meta?.summary?.maxCpcAdjusted, (value) =>
              formatCurrencyRubNullable(value, 2, 2),
            ),
          size: 100,
          meta: {
            thClassName: clsx(campaignSummaryThClassName, textActive),
            tdClassName: clsx(commonTdClassName, textActive),
          },
          cell: ({ row }) =>
            formatNullableCellValue(row.original.maxCpcAdjusted, (value) =>
              formatCurrencyRubNullable(value, 2, 2),
            ),
        },
      ],
    },
    {
      id: 'cartPrice_group',
      header: ({ table }) => renderSortableGroupHeader('Цена\n корзины', 'cartPrice', table),
      meta: {
        thClassName: clsx(campaignThClassName, sectionDividerClassName),
        tooltipText: 'Цена корзины по каждому кластеру',
      },
      columns: [
        {
          accessorKey: 'cartPrice',
          id: 'cartPrice',
          header: ({ table }) =>
            formatNullableCellValue(table.options.meta?.summary?.cartPrice, (value) =>
              formatCurrencyRubNullable(value, 0, 0),
            ),
          size: 100,
          meta: {
            thClassName: clsx(campaignSummaryThClassName, sectionDividerClassName),
            tdClassName: clsx(commonTdClassName, sectionDividerClassName),
            tdStyles: (row) => getJamCpcStyle(row.cartPrice, row.maxCartAdjusted),
          },
          cell: ({ row }) =>
            formatNullableCellValue(row.original.cartPrice, (value) =>
              formatCurrencyRubNullable(value, 0, 0),
            ),
        },
      ],
    },
    {
      id: 'maxCartAdjusted_group',
      header: ({ table }) => renderSortableGroupHeader('MAX\n корзины', 'maxCartAdjusted', table),
      meta: {
        thClassName: clsx(campaignThClassName, textActive),
        tooltipText: `Расчётная максимальная цена корзины, при которой товар будет работать в 0.\n
          Превышаете показатель - работаете в минус.\n
          Показатель динамичен и рассчитывается ежедневно, с учётом конверсий, % выкупа, % рк и других показателей`,
      },
      columns: [
        {
          accessorKey: 'maxCartAdjusted',
          id: 'maxCartAdjusted',
          header: ({ table }) =>
            formatNullableCellValue(table.options.meta?.summary?.maxCartAdjusted, (value) =>
              formatCurrencyRubNullable(value, 0, 0),
            ),
          size: 100,
          meta: {
            thClassName: clsx(campaignSummaryThClassName, textActive),
            tdClassName: clsx(commonTdClassName, textActive),
          },
          cell: ({ row }) =>
            formatNullableCellValue(row.original.maxCartAdjusted, (value) =>
              formatCurrencyRubNullable(value, 0, 0),
            ),
        },
      ],
    },
    {
      id: 'orderPrice_group',
      header: ({ table }) => renderSortableGroupHeader('Цена\n заказа', 'orderPrice', table),
      meta: {
        thClassName: clsx(campaignThClassName, sectionDividerClassName),
        tooltipText: 'Цена заказа по каждому кластеру',
      },
      columns: [
        {
          accessorKey: 'orderPrice',
          id: 'orderPrice',
          header: ({ table }) =>
            formatNullableCellValue(table.options.meta?.summary?.orderPrice, (value) =>
              formatCurrencyRubNullable(value, 0, 0),
            ),
          size: 100,
          meta: {
            thClassName: clsx(campaignSummaryThClassName, sectionDividerClassName),
            tdClassName: clsx(commonTdClassName, sectionDividerClassName),
            tdStyles: (row) => getJamCpcStyle(row.orderPrice, row.maxOrderAdjusted),
          },
          cell: ({ row }) =>
            formatNullableCellValue(row.original.orderPrice, (value) =>
              formatCurrencyRubNullable(value, 0, 0),
            ),
        },
      ],
    },
    {
      id: 'maxOrderAdjusted_group',
      header: ({ table }) => renderSortableGroupHeader('MAX\n заказа', 'maxOrderAdjusted', table),
      meta: {
        thClassName: clsx(campaignThClassName, textActive),
        tooltipText: `Расчётная максимальная цена заказа, при которой товар будет работать в 0.\n
          Превышаете показатель - работаете в минус.\n
          Показатель динамичен и рассчитывается ежедневно, с учётом конверсий, % выкупа, % рк и других показателей`,
      },
      columns: [
        {
          accessorKey: 'maxOrderAdjusted',
          id: 'maxOrderAdjusted',
          header: ({ table }) =>
            formatNullableCellValue(table.options.meta?.summary?.maxOrderAdjusted, (value) =>
              formatCurrencyRubNullable(value, 0, 0),
            ),
          size: 100,
          meta: {
            thClassName: clsx(campaignSummaryThClassName, textActive),
            tdClassName: clsx(commonTdClassName, textActive),
          },
          cell: ({ row }) =>
            formatNullableCellValue(row.original.maxOrderAdjusted, (value) =>
              formatCurrencyRubNullable(value, 0, 0),
            ),
        },
      ],
    },
    {
      ...metricsGapColumn,
      id: 'potential_gap',
      meta: {
        ...metricsGapColumn.meta,
        spanAllRows: true,
      },
    },
    {
      id: 'advPotential_group',
      header: ({ table }) => renderSortableGroupHeader('Потенц.\n РК', 'advPotential', table),
      meta: {
        thClassName: potentialThClassName,
        tooltipText: `Показывает с каким именно кластером эффективнее всего сейчас работать, увеличивать на него бюджет и позицию в выдаче.\n 
        Учитывает %РК, общую частотность, конверсию карточки, CTR`,
      },
      columns: [
        {
          accessorKey: 'advPotential',
          id: 'advPotential',
          header: ({ table }) =>
            formatNullableCellValue(table.options.meta?.summary?.advPotential, (value) =>
              formatFractionPercentNullable(value, 0),
            ),
          size: 100,
          meta: {
            thClassName: potentialSummaryThClassName,
            tdClassName: commonTdClassName,
            tdStyles: (row) => getJamAdvPotentialStyle(row.advPotential, advPotentialScale),
          },
          cell: ({ row }) =>
            formatNullableCellValue(row.original.advPotential, (value) =>
              formatFractionPercentNullable(value, 0),
            ),
        },
      ],
    },
    {
      id: 'clicksPotential_group',
      header: ({ table }) =>
        renderSortableGroupHeader('Потенц.\n кликов', 'clicksPotential', table),
      meta: {
        thClassName: potentialThClassName,
        tooltipText: `Показывает по какому именно кластеру вы недополучаете объём кликов`,
      },
      columns: [
        {
          accessorKey: 'clicksPotential',
          id: 'clicksPotential',
          header: ({ table }) =>
            formatNullableCellValue(table.options.meta?.summary?.clicksPotential, (value) =>
              formatNumberNullable(value, 0),
            ),
          size: 100,
          meta: {
            thClassName: potentialSummaryThClassName,
            tdClassName: commonTdClassName,
            tdStyles: (row) => getJamPositiveMidpointStyle(row.clicksPotential, maxClicksPotential),
          },
          cell: ({ row }) =>
            formatNullableCellValue(row.original.clicksPotential, (value) =>
              formatNumberNullable(value, 0),
            ),
        },
      ],
    },
    {
      id: 'ordersPotential_group',
      header: ({ table }) =>
        renderSortableGroupHeader('Потенц.\n Заказов', 'ordersPotential', table),
      meta: {
        thClassName: potentialThClassName,
        tooltipText: `Показывает по какому именно кластеру вы недополучаете объем заказов`,
      },
      columns: [
        {
          accessorKey: 'ordersPotential',
          id: 'ordersPotential',
          header: ({ table }) =>
            formatNullableCellValue(table.options.meta?.summary?.ordersPotential, (value) =>
              formatNumberNullable(value, 0),
            ),
          size: 100,
          meta: {
            thClassName: potentialSummaryThClassName,
            tdClassName: commonTdClassName,
            tdStyles: (row) => getJamViewsStyle(row.ordersPotential, maxOrdersPotential),
          },
          cell: ({ row }) =>
            formatNullableCellValue(row.original.ordersPotential, (value) =>
              formatNumberNullable(value, 0),
            ),
        },
      ],
    },
    {
      id: 'profitPotential_group',
      header: ({ table }) =>
        renderSortableGroupHeader('Потенц.\n Прибыли', 'profitPotential', table),
      meta: {
        thClassName: potentialThClassName,
        tooltipText: `Показывает по какому именно кластеру вы недополучаете объём прибыли до ДРР\n
        Прибыль именно до ДРР (до расходов на РК), так как при увеличении трат на этот кластер ДРР может как сильно упасть, так и сильно подняться, в зависимости от верности работы с РК и границы трафика`,
      },
      columns: [
        {
          accessorKey: 'profitPotential',
          id: 'profitPotential',
          header: ({ table }) =>
            formatNullableCellValue(table.options.meta?.summary?.profitPotential, (value) =>
              formatCurrencyRubNullable(value, 0, 0),
            ),
          size: 100,
          meta: {
            thClassName: potentialSummaryThClassName,
            tdClassName: commonTdClassName,
            tdStyles: (row) => getJamViewsStyle(row.profitPotential, maxProfitPotential),
          },
          cell: ({ row }) =>
            formatNullableCellValue(row.original.profitPotential, (value) =>
              formatCurrencyRubNullable(value, 0, 0),
            ),
        },
      ],
    },
    {
      ...rightEdgeGapColumn,
      meta: {
        ...rightEdgeGapColumn.meta,
        spanAllRows: true,
      },
      size: 0,
      maxSize: 0,
    },
  ];
}
