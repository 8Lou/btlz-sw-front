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
import { TruncatedTextWithTooltip } from '@/shared/ui/tooltip';

export const JAM_CLUSTER_COLUMN_ID = 'cluster';

const summaryThClassName =
  '!h-7.5 !bg-green-50 !p-0 !text-sm !font-medium !text-black border-b border-b-gray-500';
const commonThClassName = '!h-15 shadow-none bg-green-100';
const campaignSummaryThClassName =
  '!h-7.5 !bg-cream-50 !p-0 !text-sm !font-medium !text-black border-b border-b-gray-500';
const campaignThClassName = '!h-15 shadow-none !bg-cream-100';
const commonTdClassName = 'bg-gray-100';
const textActive = '!text-secondary-active';
const potentialThClassName = '!h-15 shadow-none !bg-peach-200';
const potentialSummaryThClassName =
  '!h-7.5 !bg-peach-100 !p-0 !text-sm !font-medium !text-black border-b border-b-gray-500';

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
      <div className="pr-3">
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
    borderClassName: 'border-x! border-gray-500!',
  });

  return [
    {
      id: JAM_CLUSTER_COLUMN_ID,
      accessorKey: 'textCluster',
      enableSorting: false,
      size: 300,
      meta: {
        thClassName:
          '!p-0 !items-stretch !cursor-default !shadow-none border-b border-b-gray-600 !bg-white',
        tdClassName: '!bg-gray-100 !p-0 justify-start',
        spanAllRows: true,
      },
      header: () => <JamClusterColumnHeader />,
      cell: ({ row, table }) => {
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
            className="flex h-full items-start px-3 py-2 text-sm text-gray-900 w-full"
            onClick={handleClick}
          >
            <TruncatedTextWithTooltip
              text={row.original.textCluster ?? '-'}
              className="line-clamp-1"
            />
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
          header: ({ table }) => formatNumberNullable(table.options.meta?.summary?.totalFrequency),
          size: 100,
          meta: {
            thClassName: summaryThClassName,
            tdClassName: commonTdClassName,
          },
          cell: ({ row }) => formatNumber(row.original.totalFrequency),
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
            formatFractionPercentNullable(table.options.meta?.summary?.coveragePerc),
          size: 100,
          meta: {
            thClassName: summaryThClassName,
            tdClassName: commonTdClassName,
            tdStyles: (row) => getJamClusterCoverageStyle(row.coveragePerc),
          },
          cell: ({ row }) => formatFractionPercentNullable(row.original.coveragePerc),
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
            formatNumberNullable(table.options.meta?.summary?.weightedAveragePosition),
          size: 100,
          meta: {
            thClassName: summaryThClassName,
            tdClassName: commonTdClassName,
            tdStyles: (row) => getJamAveragePositionStyle(row.weightedAveragePosition),
          },
          cell: ({ row }) =>
            row.original.weightedAveragePosition
              ? formatNumberNullable(row.original.weightedAveragePosition)
              : '-',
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
          header: ({ table }) => formatNumberNullable(table.options.meta?.summary?.impressions),
          size: 100,
          meta: {
            thClassName: summaryThClassName,
            tdClassName: commonTdClassName,
            tdStyles: (row) => getJamViewsStyle(row.impressions, maxImpressions),
          },
          cell: ({ row }) => formatNumberNullable(row.original.impressions),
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
          header: ({ table }) => formatNumberNullable(table.options.meta?.summary?.totalOpenCard),
          size: 100,
          meta: {
            thClassName: summaryThClassName,
            tdClassName: commonTdClassName,
            tdStyles: (row) => getJamClicksStyle(row.totalOpenCard, maxTotalOpenCard),
          },
          cell: ({ row }) => formatNumberNullable(row.original.totalOpenCard),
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
            formatFractionPercentNullable(table.options.meta?.summary?.openToCartConvJam, 2),
          size: 100,
          meta: {
            thClassName: summaryThClassName,
            tdClassName: commonTdClassName,
          },
          cell: ({ row }) => formatFractionPercentNullable(row.original.openToCartConvJam, 2),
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
          header: ({ table }) => formatNumberNullable(table.options.meta?.summary?.totalAddToCart),
          size: 100,
          meta: {
            thClassName: summaryThClassName,
            tdClassName: commonTdClassName,
            tdStyles: (row) => getJamViewsStyle(row.totalAddToCart, maxTotalAddToCart),
          },
          cell: ({ row }) => formatNumberNullable(row.original.totalAddToCart),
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
            formatFractionPercentNullable(table.options.meta?.summary?.cardToOrderConvJam, 2),
          size: 100,
          meta: {
            thClassName: summaryThClassName,
            tdClassName: commonTdClassName,
          },
          cell: ({ row }) => formatFractionPercentNullable(row.original.cardToOrderConvJam, 2),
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
          header: ({ table }) => formatNumberNullable(table.options.meta?.summary?.totalOrders),
          size: 100,
          meta: {
            thClassName: summaryThClassName,
            tdClassName: commonTdClassName,
            tdStyles: (row) =>
              getJamPercentilePositiveStyle(row.totalOrders, { ...totalOrdersScale, min: 0 }),
          },
          cell: ({ row }) => formatNumberNullable(row.original.totalOrders),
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
          header: ({ table }) =>
            formatFractionPercentNullable(table.options.meta?.summary?.salesPercent, 2),
          size: 100,
          meta: {
            thClassName: summaryThClassName,
            tdClassName: commonTdClassName,
            tdStyles: (row) => getJamViewsStyle(row.salesPercent, maxSalesPercent),
          },
          cell: ({ row }) => formatFractionPercentNullable(row.original.salesPercent, 2),
        },
      ],
    },
    {
      id: 'cartConvJam_group',
      header: ({ table }) => renderSortableGroupHeader('Конв.\nкарточки', 'cartConvJam', table),
      meta: {
        thClassName: commonThClassName,
        tooltipText: 'Формула: Заказы / Клики общие',
      },
      columns: [
        {
          accessorKey: 'cartConvJam',
          id: 'cartConvJam',
          header: ({ table }) =>
            formatFractionPercentNullable(table.options.meta?.summary?.cartConvJam, 2),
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
          cell: ({ row }) => formatFractionPercentNullable(row.original.cartConvJam, 2),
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
          header: ({ table }) => formatNumberNullable(table.options.meta?.summary?.totalViews),
          size: 100,
          meta: {
            thClassName: campaignSummaryThClassName,
            tdClassName: commonTdClassName,
          },
          cell: ({ row }) => formatNumberNullable(row.original.totalViews),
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
          header: ({ table }) => formatNumberNullable(table.options.meta?.summary?.totalClicks),
          size: 100,
          meta: {
            thClassName: campaignSummaryThClassName,
            tdClassName: commonTdClassName,
          },
          cell: ({ row }) => formatNumberNullable(row.original.totalClicks),
        },
      ],
    },
    {
      id: 'cpcAdv_group',
      header: ({ table }) => renderSortableGroupHeader('СРС РК', 'cpcAdv', table),
      meta: {
        thClassName: campaignThClassName,
      },
      columns: [
        {
          accessorKey: 'cpcAdv',
          id: 'cpcAdv',
          header: ({ table }) =>
            formatCurrencyRubNullable(table.options.meta?.summary?.cpcAdv, 0, 2),
          size: 100,
          meta: {
            thClassName: campaignSummaryThClassName,
            tdClassName: commonTdClassName,
          },
          cell: ({ row }) => formatCurrencyRubNullable(row.original.cpcAdv, 0, 2),
        },
      ],
    },
    {
      id: 'ctr_group',
      header: ({ table }) => renderSortableGroupHeader('CTR', 'ctr', table),
      meta: {
        thClassName: campaignThClassName,
      },
      columns: [
        {
          accessorKey: 'ctr',
          id: 'ctr',
          header: ({ table }) => formatFractionPercentNullable(table.options.meta?.summary?.ctr, 2),
          size: 100,
          meta: {
            thClassName: campaignSummaryThClassName,
            tdClassName: commonTdClassName,
            tdStyles: (row) => getJamViewsStyle(row.ctr, 0.1),
          },
          cell: ({ row }) => formatFractionPercentNullable(row.original.ctr, 2),
        },
      ],
    },
    {
      id: 'totalSum_group',
      header: ({ table }) => renderSortableGroupHeader('Затраты РК', 'totalSum', table),
      meta: {
        thClassName: campaignThClassName,
      },
      columns: [
        {
          accessorKey: 'totalSum',
          id: 'totalSum',
          header: ({ table }) =>
            formatCurrencyRubNullable(table.options.meta?.summary?.totalSum, 0, 0),
          size: 100,
          meta: {
            thClassName: campaignSummaryThClassName,
            tdClassName: commonTdClassName,
          },
          cell: ({ row }) => formatCurrencyRubNullable(row.original.totalSum, 0, 0),
        },
      ],
    },
    {
      id: 'drr_group',
      header: ({ table }) => renderSortableGroupHeader('ДРР', 'drr', table),
      meta: {
        thClassName: campaignThClassName,
      },
      columns: [
        {
          accessorKey: 'drr',
          id: 'drr',
          header: ({ table }) => formatFractionPercentNullable(table.options.meta?.summary?.drr, 2),
          size: 100,
          meta: {
            thClassName: campaignSummaryThClassName,
            tdClassName: commonTdClassName,
            tdStyles: (row) => getJamDrrStyle(row.drr),
          },
          cell: ({ row }) => formatFractionPercentNullable(row.original.drr, 2),
        },
      ],
    },
    {
      id: 'advPercent_group',
      header: ({ table }) => renderSortableGroupHeader('% РК', 'advPercent', table),
      meta: {
        thClassName: campaignThClassName,
      },
      columns: [
        {
          accessorKey: 'advPercent',
          id: 'advPercent',
          header: ({ table }) =>
            formatFractionPercentNullable(table.options.meta?.summary?.advPercent, 0),
          size: 100,
          meta: {
            thClassName: campaignSummaryThClassName,
            tdClassName: commonTdClassName,
            tdStyles: (row) => getJamAdvPercentStyle(row.advPercent),
          },
          cell: ({ row }) => formatFractionPercentNullable(row.original.advPercent, 0),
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
      },
      columns: [
        {
          accessorKey: 'cpmApi',
          id: 'cpmApi',
          header: ({ table }) =>
            formatCurrencyRubNullable(table.options.meta?.summary?.cpmApi, 0, 0),
          size: 100,
          meta: {
            thClassName: campaignSummaryThClassName,
            tdClassName: commonTdClassName,
            tdStyles: (row) => getJamCpmStyle(row.cpmApi, row.maxCpm),
          },
          cell: ({ row }) =>
            row.original.cpmApi ? formatCurrencyRubNullable(row.original.cpmApi, 0, 0) : '-',
        },
      ],
    },
    {
      id: 'maxCpm_group',
      header: ({ table }) => renderSortableGroupHeader('MAX\n CPM', 'maxCpm', table),
      meta: {
        thClassName: clsx(campaignThClassName, textActive),
      },
      columns: [
        {
          accessorKey: 'maxCpm',
          id: 'maxCpm',
          header: ({ table }) =>
            formatCurrencyRubNullable(table.options.meta?.summary?.maxCpm, 0, 0),
          size: 100,
          meta: {
            thClassName: clsx(campaignSummaryThClassName, textActive),
            tdClassName: clsx(commonTdClassName, textActive),
          },
          cell: ({ row }) =>
            row.original.maxCpm ? formatCurrencyRubNullable(row.original.maxCpm, 0, 0) : '-',
        },
      ],
    },
    {
      id: 'cpcGeneral_group',
      header: ({ table }) => renderSortableGroupHeader('CPC\n общий', 'cpcGeneral', table),
      meta: {
        thClassName: campaignThClassName,
      },
      columns: [
        {
          accessorKey: 'cpcGeneral',
          id: 'cpcGeneral',
          header: ({ table }) =>
            formatCurrencyRubNullable(table.options.meta?.summary?.cpcGeneral, 2, 2),
          size: 100,
          meta: {
            thClassName: campaignSummaryThClassName,
            tdClassName: commonTdClassName,
            tdStyles: (row, table) =>
              getJamCpcStyle(
                row.cpcGeneral,
                row.maxCpcAdjusted,
                table.options.meta?.summary?.maxCpcAdjusted,
              ),
          },
          cell: ({ row }) =>
            row.original.cpcGeneral ? formatCurrencyRubNullable(row.original.cpcGeneral, 2, 2) : '',
        },
      ],
    },
    {
      id: 'maxCpcAdjusted_group',
      header: ({ table }) => renderSortableGroupHeader('MAX\n CPC', 'maxCpcAdjusted', table),
      meta: {
        thClassName: clsx(campaignThClassName, textActive),
      },
      columns: [
        {
          accessorKey: 'maxCpcAdjusted',
          id: 'maxCpcAdjusted',
          header: ({ table }) =>
            formatCurrencyRubNullable(table.options.meta?.summary?.maxCpcAdjusted, 2, 2),
          size: 100,
          meta: {
            thClassName: clsx(campaignSummaryThClassName, textActive),
            tdClassName: clsx(commonTdClassName, textActive),
          },
          cell: ({ row }) =>
            row.original.maxCpcAdjusted
              ? formatCurrencyRubNullable(row.original.maxCpcAdjusted, 2, 2)
              : '-',
        },
      ],
    },
    {
      id: 'cartPrice_group',
      header: ({ table }) => renderSortableGroupHeader('Цена\n корзины', 'cartPrice', table),
      meta: {
        thClassName: campaignThClassName,
      },
      columns: [
        {
          accessorKey: 'cartPrice',
          id: 'cartPrice',
          header: ({ table }) =>
            formatCurrencyRubNullable(table.options.meta?.summary?.cartPrice, 0, 0),
          size: 100,
          meta: {
            thClassName: campaignSummaryThClassName,
            tdClassName: commonTdClassName,
            tdStyles: (row, table) =>
              getJamCpcStyle(
                row.cartPrice,
                row.maxCartAdjusted,
                table.options.meta?.summary?.maxCartAdjusted,
              ),
          },
          cell: ({ row }) =>
            row.original.cartPrice ? formatCurrencyRubNullable(row.original.cartPrice, 0, 0) : '',
        },
      ],
    },
    {
      id: 'maxCartAdjusted_group',
      header: ({ table }) => renderSortableGroupHeader('MAX\n корзины', 'maxCartAdjusted', table),
      meta: {
        thClassName: clsx(campaignThClassName, textActive),
      },
      columns: [
        {
          accessorKey: 'maxCartAdjusted',
          id: 'maxCartAdjusted',
          header: ({ table }) =>
            formatCurrencyRubNullable(table.options.meta?.summary?.maxCartAdjusted, 0, 0),
          size: 100,
          meta: {
            thClassName: clsx(campaignSummaryThClassName, textActive),
            tdClassName: clsx(commonTdClassName, textActive),
          },
          cell: ({ row }) =>
            row.original.maxCartAdjusted
              ? formatCurrencyRubNullable(row.original.maxCartAdjusted, 0, 0)
              : '-',
        },
      ],
    },
    {
      id: 'orderPrice_group',
      header: ({ table }) => renderSortableGroupHeader('Цена\n заказа', 'orderPrice', table),
      meta: {
        thClassName: campaignThClassName,
      },
      columns: [
        {
          accessorKey: 'orderPrice',
          id: 'orderPrice',
          header: ({ table }) =>
            formatCurrencyRubNullable(table.options.meta?.summary?.orderPrice, 0, 0),
          size: 100,
          meta: {
            thClassName: campaignSummaryThClassName,
            tdClassName: commonTdClassName,
            tdStyles: (row, table) =>
              getJamCpcStyle(
                row.orderPrice,
                row.maxOrderAdjusted,
                table.options.meta?.summary?.maxOrderAdjusted,
              ),
          },
          cell: ({ row }) =>
            row.original.orderPrice ? formatCurrencyRubNullable(row.original.orderPrice, 0, 0) : '',
        },
      ],
    },
    {
      id: 'maxOrderAdjusted_group',
      header: ({ table }) => renderSortableGroupHeader('MAX\n заказа', 'maxOrderAdjusted', table),
      meta: {
        thClassName: clsx(campaignThClassName, textActive),
      },
      columns: [
        {
          accessorKey: 'maxOrderAdjusted',
          id: 'maxOrderAdjusted',
          header: ({ table }) =>
            formatCurrencyRubNullable(table.options.meta?.summary?.maxOrderAdjusted, 0, 0),
          size: 100,
          meta: {
            thClassName: clsx(campaignSummaryThClassName, textActive),
            tdClassName: clsx(commonTdClassName, textActive),
          },
          cell: ({ row }) =>
            row.original.maxOrderAdjusted
              ? formatCurrencyRubNullable(row.original.maxOrderAdjusted, 0, 0)
              : '-',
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
            formatFractionPercentNullable(table.options.meta?.summary?.advPotential, 0),
          size: 100,
          meta: {
            thClassName: potentialSummaryThClassName,
            tdClassName: commonTdClassName,
            tdStyles: (row) => getJamAdvPotentialStyle(row.advPotential, advPotentialScale),
          },
          cell: ({ row }) => formatFractionPercentNullable(row.original.advPotential, 0),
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
            formatNumberNullable(table.options.meta?.summary?.clicksPotential, 0),
          size: 100,
          meta: {
            thClassName: potentialSummaryThClassName,
            tdClassName: commonTdClassName,
            tdStyles: (row) => getJamPositiveMidpointStyle(row.clicksPotential, maxClicksPotential),
          },
          cell: ({ row }) => formatNumberNullable(row.original.clicksPotential, 0),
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
            formatNumberNullable(table.options.meta?.summary?.ordersPotential, 0),
          size: 100,
          meta: {
            thClassName: potentialSummaryThClassName,
            tdClassName: commonTdClassName,
            tdStyles: (row) => getJamViewsStyle(row.ordersPotential, maxOrdersPotential),
          },
          cell: ({ row }) =>
            row.original.ordersPotential
              ? formatNumberNullable(row.original.ordersPotential, 0)
              : '-',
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
            formatCurrencyRubNullable(table.options.meta?.summary?.profitPotential, 0, 0),
          size: 100,
          meta: {
            thClassName: potentialSummaryThClassName,
            tdClassName: commonTdClassName,
            tdStyles: (row) => getJamViewsStyle(row.profitPotential, maxProfitPotential),
          },
          cell: ({ row }) =>
            row.original.profitPotential
              ? formatCurrencyRubNullable(row.original.profitPotential, 0, 0)
              : '-',
        },
      ],
    },
  ];
}
