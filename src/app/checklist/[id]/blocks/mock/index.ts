import { createColumnHelper } from '@tanstack/react-table';
import type { ChecklistTableBlock } from '@/app/checklist/[id]/blocks/types';
import type { ChecklistRow } from '@/app/checklist/[id]/model/ChecklistRow';

const columnHelper = createColumnHelper<ChecklistRow>();

export const mockBlock: ChecklistTableBlock<ChecklistRow> = {
  id: 'mock_spacer',
  columns: [
    columnHelper.display({
      id: 'mock_spacer_col',
      size: 1000,
      header: () => null,
      cell: () => null,
    }),
  ],
};
