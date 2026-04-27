import type { ColumnDef } from '@tanstack/react-table';
import { columnHelper } from '@/app/checklist/[id]/columns/utils';
import type { ChecklistRow } from '@/app/checklist/[id]/model/ChecklistRow';
import type { ChecklistTableBlock } from '../types';
import WarningsList, { WarningsColumnHeader } from './WarningsList';

const WARNINGS_COLUMN_WIDTH = 560;

const warningsColumn: ColumnDef<ChecklistRow> = columnHelper.display({
  id: 'warnings',
  size: WARNINGS_COLUMN_WIDTH,
  minSize: WARNINGS_COLUMN_WIDTH,
  maxSize: WARNINGS_COLUMN_WIDTH,
  header: () => <WarningsColumnHeader />,
  meta: {
    thClassName:
      'bg-red-200! [&::before]:hidden border-b! border-gray-600! h-full! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0! flex items-center justify-center',
    spanAllRowsInBody: true,
    tdStyles: () => ({
      width: WARNINGS_COLUMN_WIDTH,
      minWidth: WARNINGS_COLUMN_WIDTH,
      maxWidth: WARNINGS_COLUMN_WIDTH,
      height: '100%',
      padding: 0,
      backgroundColor: 'transparent',
      borderBottom: 'none',
    }),
  },
  cell: () => <WarningsList />,
});

export const warningsBlock = (warningsCount: number = 0): ChecklistTableBlock<ChecklistRow> => ({
  id: 'warnings',
  section: {
    id: 'warnings_section',
    label: 'Опасности',
    counter: warningsCount,
    barColor: 'var(--color-red-200)',
    defaultExpanded: false,
    barMarginLeft: 0,
    barHeaderHeight: 105,
    columnIds: [warningsColumn.id!],
  },
  columns: [warningsColumn],
});
