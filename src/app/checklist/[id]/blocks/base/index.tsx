import { type ColumnDef, createColumnHelper } from '@tanstack/react-table';
import type { ChecklistRow } from '../../model/ChecklistRow';
import type { ChecklistTableBlock } from '../types';
import { BASE_TH_CLASS } from '../constants';
import clsx from 'clsx';
import { ChecklistDateHeaderCell } from '@/app/checklist/[id]/ui/ChecklistDateHeaderCell';

const columnHelper = createColumnHelper<ChecklistRow>();

const baseBlockColumns = [
  columnHelper.accessor('date', {
    id: 'date',
    header: ({ table }) => {
      const img = table.options.meta?.headerThumbnail;
      return <ChecklistDateHeaderCell imageUrl={img?.imageUrl} alt={img?.alt ?? ''} />;
    },
    size: 120,
    enableSorting: false,
    meta: {
      spanAllRows: true,
      thClassName: clsx(
        BASE_TH_CLASS,
        'p-0! h-full! min-h-0! items-stretch! overflow-visible! rounded-tl-lg',
        'flex flex-col justify-center',
      ),
      tdClassName: 'h-10! bg-white flex items-center justify-center',
    },
    cell: ({ getValue }) => {
      const value = getValue();
      const text = value != null && String(value).trim() !== '' ? String(value) : '—';
      return (
        <span className="text-sm font-medium text-gray-900 block w-full text-center">{text}</span>
      );
    },
  }),
];

export const baseBlock: ChecklistTableBlock<ChecklistRow> = {
  id: 'base',
  fixed: true,
  columns: baseBlockColumns as ColumnDef<ChecklistRow>[],
};
