import type { ColumnDef } from '@tanstack/react-table';
import { columnHelper } from '@/app/checklist/[id]/columns/utils';
import { ChecklistRow } from '@/app/checklist/[id]/model/ChecklistRow';
import { ChecklistTableBlock } from '../types';
import NotesList from './NotesList';

const NotesCell = ({ date, row, table }: Parameters<typeof NotesList>[0]) => (
  <NotesList date={date} row={row} table={table} />
);

const notesGroupColumn = columnHelper.display({
  id: 'notes',
  header: () => <div className="ml-4 text-left! w-full">Лог действий</div>,
  size: 250,
  meta: {
    thClassName:
      'bg-purple-200! [&::before]:hidden border-b! border-gray-600! h-full! font-sans! font-medium! text-sm! leading-[120%]! p-0! flex items-center justify-center',
    tdClassName: 'bg-white! h-10! p-0! text-center! font-sans! text-sm!',
  },
  cell: ({ row, table }) => {
    const [day, month, year] = row.original.date.split('.');
    const isoDate = `${year}-${month}-${day}`;

    return <NotesCell date={isoDate} row={row} table={table} />;
  },
});

export const notesBlock: ChecklistTableBlock<ChecklistRow> = {
  id: 'notes',
  section: {
    id: 'notes_section',
    label: 'Лог действий',
    barColor: 'var(--color-purple-200)',
    defaultExpanded: false,
    barMarginLeft: 0,
    barHeaderHeight: 105,
    columnIds: [notesGroupColumn.id!],
  },
  columns: [notesGroupColumn] as ColumnDef<ChecklistRow>[],
};
