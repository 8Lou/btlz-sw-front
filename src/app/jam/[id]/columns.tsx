'use client';

import { type WbJamRowDto } from '@/api/model/wb-jam.types';
import { getJamAveragePositionStyle, getJamClusterCoverageStyle } from '@/app/jam/[id]/formatters';
import { JamClusterColumnHeader } from '@/app/jam/[id]/ui/JamClusterColumnHeader';
import { formatFractionPercentNullable, formatNumber, formatNumberNullable } from '@/utils/format';
import { type ColumnDef } from '@tanstack/react-table';

export const JAM_CLUSTER_COLUMN_ID = 'cluster';

const commonThClassName = '[&>div]:whitespace-pre-line shadow-none bg-green-100';
const commonTdClassName = 'bg-gray-100';

export function getJamColumns(): ColumnDef<WbJamRowDto>[] {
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
  ];
}
