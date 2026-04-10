'use client';

import { type WbJamRowDto } from '@/api/model/wb-jam.types';
import { type ColumnDef } from '@tanstack/react-table';

const commonThClassName = '[&>div]:whitespace-pre-line shadow-none';

export function getJamColumns(): ColumnDef<WbJamRowDto>[] {
  return [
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
