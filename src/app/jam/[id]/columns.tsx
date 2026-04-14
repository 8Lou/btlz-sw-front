'use client';

import { type WbJamRowDto } from '@/api/model/wb-jam.types';
import {
  getJamAveragePositionStyle,
  getJamClicksStyle,
  getJamClusterCoverageStyle,
  getJamPercentilePositiveStyle,
  getJamViewsStyle,
} from '@/app/jam/[id]/formatters';
import { JamClusterColumnHeader } from '@/app/jam/[id]/ui/JamClusterColumnHeader';
import { getNumericColumnMinMaxPercentileUpper } from '@/shared/lib/table';
import { createTableGapColumn } from '@/shared/ui/table';
import { formatFractionPercentNullable, formatNumber, formatNumberNullable } from '@/utils/format';
import { type ColumnDef } from '@tanstack/react-table';

export const JAM_CLUSTER_COLUMN_ID = 'cluster';

const commonThClassName = '[&>div]:whitespace-pre-line shadow-none bg-green-100';
const commonTdClassName = 'bg-gray-100';

export function getJamColumns(rows: WbJamRowDto[]): ColumnDef<WbJamRowDto>[] {
  const { maxViews, maxTotalOpenCard, maxTotalAddToCart } = rows.reduce(
    (acc, row) => {
      if ((row.totalViews || 0) > acc.maxViews) acc.maxViews = row.totalViews || 0;
      if ((row.totalOpenCard || 0) > acc.maxTotalOpenCard)
        acc.maxTotalOpenCard = row.totalOpenCard || 0;
      if ((row.totalAddToCart || 0) > acc.maxTotalAddToCart)
        acc.maxTotalAddToCart = row.totalAddToCart || 0;

      return acc;
    },
    { maxViews: 0, maxTotalOpenCard: 0, maxTotalAddToCart: 0 },
  );
  const totalOrdersScale = getNumericColumnMinMaxPercentileUpper(rows, (row) => row.totalOrders, {
    gradientScalePercentile: 50,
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
        tdClassName: '!bg-gray-100 !p-0',
      },
      header: () => <JamClusterColumnHeader />,
      cell: ({ row }) => (
        <div className="flex h-full items-center px-4 py-2 text-sm text-gray-900">
          <span className="line-clamp-1 wrap-anywhere">{row.original.textCluster ?? '-'}</span>
        </div>
      ),
    },
    {
      accessorKey: 'totalFrequency',
      header: 'Частота\n за период',
      size: 100,
      meta: {
        showSortIcon: true,
        thClassName: commonThClassName,
        tdClassName: commonTdClassName,
        tooltipText: 'Общая частота кластера (количество показов в WB) за выбранный выше период',
      },
      cell: ({ row }) => formatNumber(row.original.totalFrequency),
    },
    {
      accessorKey: 'advPercent',
      header: '% охвата\nкластера',
      size: 100,
      meta: {
        showSortIcon: true,
        thClassName: commonThClassName,
        tdClassName: commonTdClassName,
        tdStyles: (row) => getJamClusterCoverageStyle(row.advPercent),
        tooltipText:
          'Процент показов товара по определенному кластеру за период, от общей частоты кластера на ВБ',
      },
      cell: ({ row }) => formatFractionPercentNullable(row.original.advPercent),
    },
    {
      accessorKey: 'weightedAveragePosition',
      header: 'Средняя\nпозиция',
      size: 100,
      meta: {
        showSortIcon: true,
        thClassName: commonThClassName,
        tdClassName: commonTdClassName,
        tdStyles: (row) => getJamAveragePositionStyle(row.weightedAveragePosition),
        tooltipText: 'Средняя позиция на крайние 3 дня выбранного периода',
      },
      cell: ({ row }) =>
        row.original.weightedAveragePosition
          ? formatNumberNullable(row.original.weightedAveragePosition)
          : '-',
    },
    createTableGapColumn('metrics_gap', { borderClassName: 'border-x! border-gray-500!' }),
    {
      accessorKey: 'totalViews',
      header: 'Показы\nза период',
      size: 100,
      meta: {
        showSortIcon: true,
        thClassName: commonThClassName,
        tdClassName: commonTdClassName,
        tdStyles: (row) => getJamViewsStyle(row.totalViews, maxViews),
        tooltipText: 'Количество показов за выбранный период по конкретным кластерам',
      },
      cell: ({ row }) => formatNumberNullable(row.original.totalViews),
    },
    {
      accessorKey: 'totalOpenCard',
      header: 'Клики\nобщие',
      size: 100,
      meta: {
        showSortIcon: true,
        thClassName: commonThClassName,
        tdClassName: commonTdClassName,
        tdStyles: (row) => getJamClicksStyle(row.totalOpenCard, maxTotalOpenCard),
        tooltipText: 'Общее количество кликов по кластерам, на основе Джема, за выбранный период',
      },
      cell: ({ row }) => formatNumberNullable(row.original.totalOpenCard),
    },
    {
      accessorKey: 'openToCartConvJam',
      header: 'Конв.\nв корзину',
      size: 100,
      meta: {
        showSortIcon: true,
        thClassName: commonThClassName,
        tdClassName: commonTdClassName,
        tooltipText: 'Формула: Корзины / Клики общие',
      },
      cell: ({ row }) => formatFractionPercentNullable(row.original.openToCartConvJam, 2),
    },
    {
      accessorKey: 'totalAddToCart',
      header: 'Корзин,\nшт',
      size: 100,
      meta: {
        showSortIcon: true,
        thClassName: commonThClassName,
        tdClassName: commonTdClassName,
        tdStyles: (row) => getJamViewsStyle(row.totalAddToCart, maxTotalAddToCart),
        tooltipText: 'Общее количество корзин по кластерам, на основе Джема, за выбранный период',
      },
      cell: ({ row }) => formatNumberNullable(row.original.totalAddToCart),
    },
    {
      accessorKey: 'cardToOrderConvJam',
      header: 'Конв.\nв заказ',
      size: 100,
      meta: {
        showSortIcon: true,
        thClassName: commonThClassName,
        tdClassName: commonTdClassName,
        tooltipText: 'Формула: Заказы / Корзины',
      },
      cell: ({ row }) => formatFractionPercentNullable(row.original.cardToOrderConvJam, 2),
    },
    {
      accessorKey: 'totalOrders',
      header: 'Заказали,\nшт',
      size: 100,
      meta: {
        showSortIcon: true,
        thClassName: commonThClassName,
        tdClassName: commonTdClassName,
        tdStyles: (row) => getJamPercentilePositiveStyle(row.totalOrders, totalOrdersScale),
        tooltipText: 'Общее количество заказов по кластерам, на основе Джема, за выбранный период',
      },
      cell: ({ row }) => formatNumberNullable(row.original.totalOrders),
    },
  ];
}
