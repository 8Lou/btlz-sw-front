import { type ColumnDef, createColumnHelper } from '@tanstack/react-table';
import type { ChecklistRow } from '../../model/ChecklistRow';
import type { ChecklistTableBlock } from '../types';
import { BASE_TH_CLASS } from '../constants';

const columnHelper = createColumnHelper<ChecklistRow>();

const MOCK_COLUMN_COUNT = 20;

const mockBlockColumns: ColumnDef<ChecklistRow>[] = Array.from(
  { length: MOCK_COLUMN_COUNT },
  (_, i) =>
    columnHelper.display({
      id: `mock_${i + 1}`,
      header: () => <span>Колонка {i + 1}</span>,
      size: 120,
      enableSorting: false,
      meta: {
        thClassName: `${BASE_TH_CLASS} !max-h-26.25`,
        tdClassName: '!h-10 bg-white flex items-center justify-center text-sm text-gray-400',
      },
      cell: () => <span>—</span>,
    }),
);

export const mockBlock: ChecklistTableBlock<ChecklistRow> = {
  id: 'mock',
  columns: mockBlockColumns,
};
