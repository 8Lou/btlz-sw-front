import { type ColumnDef, createColumnHelper } from '@tanstack/react-table';
import type { ChecklistRow } from '../../model/ChecklistRow';
import type { ChecklistTableBlock } from '../types';
import { BASE_TH_CLASS } from '../constants';
import clsx from 'clsx';
import { ChecklistDateHeaderCell } from '@/app/checklist/[id]/ui/ChecklistDateHeaderCell';
import ChecklistRowSelectorCell from '@/app/checklist/[id]/ui/ChecklistRowSelectorCell';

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
      tdClassName: 'h-10! p-0! bg-white! flex items-stretch justify-stretch',
      tdStyles: () => ({ padding: 0 }),
    },
    cell: ({ getValue, row, table }) => (
      <ChecklistRowSelectorCell value={String(getValue() ?? '')} row={row} table={table} />
    ),
  }),
];

export const baseBlock: ChecklistTableBlock<ChecklistRow> = {
  id: 'base',
  fixed: true,
  columns: baseBlockColumns as ColumnDef<ChecklistRow>[],
};
