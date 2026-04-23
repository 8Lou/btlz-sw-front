import type { ColumnDef } from '@tanstack/react-table';
import { columnHelper } from '@/app/checklist/[id]/columns/utils';
import { ChecklistRow } from '@/app/checklist/[id]/model/ChecklistRow';
import { useChecklistStore } from '@/app/checklist/[id]/model/checklistStore';
import { ChecklistTableBlock } from '../types';
import NotesList from './NotesList';

const NotesCell = ({ date }: { date: string }) => {
  const activeNoteDate = useChecklistStore((s) => s.activeNoteDate);
  return (
    <>
      <NotesList date={date} />
      {activeNoteDate === date && (
        <div className="absolute inset-0 pointer-events-none shadow-[inset_0_0_0_1px_var(--color-primary-500)] z-10" />
      )}
    </>
  );
};

const notesGroupColumn = columnHelper.display({
  id: 'notes',
  header: 'Лог действий',
  meta: {
    thClassName:
      'bg-purple-200! [&::before]:hidden border-b! border-gray-600! h-full! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0! flex items-center justify-center',
    tdClassName: 'bg-white! h-10! p-0! text-center! font-sans! text-sm!',
  },
  cell: ({ row }) => {
    const [day, month, year] = row.original.date.split('.');
    const isoDate = `${year}-${month}-${day}`;
    return <NotesCell date={isoDate} />;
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
