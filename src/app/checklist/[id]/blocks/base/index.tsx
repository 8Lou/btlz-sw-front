import { type ColumnDef, createColumnHelper } from '@tanstack/react-table';
import type { ChecklistRow } from '../../model/ChecklistRow';
import type { ChecklistTableBlock } from '../types';
import { BASE_TH_CLASS } from '../constants';
import clsx from 'clsx';

const columnHelper = createColumnHelper<ChecklistRow>();

const baseBlockColumns = [
  columnHelper.accessor('date', {
    id: 'date',
    header: () => null,
    size: 120,
    enableSorting: false,
    meta: {
      thClassName: clsx(BASE_TH_CLASS, '!max-h-26.25 !p-0'),
      tdClassName: 'h-10! bg-white flex items-center justify-center',
    },
    cell: ({ getValue }) => (
      <span className="text-sm font-medium text-gray-900 block w-full text-center">
        {getValue()}
      </span>
    ),
  }),
];

export const baseBlock: ChecklistTableBlock<ChecklistRow> = {
  id: 'base',
  fixed: true,
  columns: baseBlockColumns as ColumnDef<ChecklistRow>[],
};
