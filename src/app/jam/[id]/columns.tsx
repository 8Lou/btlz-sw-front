'use client';

import { type WbJamRowDto } from '@/api/model/wb-jam.types';
import { JamClusterColumnHeader } from '@/app/jam/[id]/ui/JamClusterColumnHeader';
import { type ColumnDef } from '@tanstack/react-table';

export const JAM_CLUSTER_COLUMN_ID = 'cluster';

const commonThClassName = '[&>div]:whitespace-pre-line shadow-none';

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
          <span className="line-clamp-2 [overflow-wrap:anywhere]">
            {row.original.textCluster ?? '—'}
          </span>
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
      },
      cell: ({ row }) => row.original.totalFrequency,
    },
  ];
}
