'use client';

import { useRef, useState } from 'react';
import Popover from '@/shared/ui/popover/PopoverWithTrigger';
import { PopoverRef } from '@/shared/ui/popover/types';
import InfoTooltip from '@/shared/ui/tooltip/InfoTooltip';
import Button from '@/shared/ui/button/Button';
import Textarea from '@/shared/ui/textarea/Textarea';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { ToastType } from '@/contexts/ToastContext/types';
import {
  useNotes,
  useCreateNote,
  useUpdateNote,
  useDeleteNote,
} from '@/app/checklist/[id]/model/useNotes';
import { useChecklistStore } from '@/app/checklist/[id]/model/checklistStore';
import type { ChecklistRow } from '@/app/checklist/[id]/model/ChecklistRow';
import type { Row, Table } from '@tanstack/react-table';

interface Props {
  date: string;
  row: Row<ChecklistRow>;
  table: Table<ChecklistRow>;
}

const NotesList = ({ date, row, table }: Props) => {
  const { workspace } = useWorkspace();
  const workspaceId = workspace?.id ?? 0;
  const nmId = useChecklistStore((s) => s.nmId);
  const popoverRef = useRef<PopoverRef>(null);
  const [isOpen, setIsOpen] = useState(false);

  const { data: allNotes = [] } = useNotes(workspaceId, nmId ?? 0);
  const note = allNotes.find((n) => n.date.slice(0, 10) === date) ?? null;

  function handleClose() {
    popoverRef.current?.hide();
  }

  function handleVisibleChange(open: boolean) {
    setIsOpen(open);

    if (open) {
      table.resetRowSelection();
      row.toggleSelected(true);

      return;
    }

    row.toggleSelected(false);
  }

  return (
    <Popover
      ref={popoverRef}
      trigger="click"
      placement="bottomLeft"
      offset={4}
      triggerBlock
      className="w-full h-full"
      onVisibleChange={handleVisibleChange}
      content={
        <NotePopoverContent
          note={note}
          workspaceId={workspaceId}
          nmId={nmId ?? 0}
          date={date}
          onClose={handleClose}
        />
      }
    >
      <InfoTooltip
        text={note?.text ?? ''}
        position="right"
        enabled={!!note?.text && !isOpen}
        delay={500}
        textWrap
        parentClassName="h-full"
      >
        <div className="w-full h-full flex items-center justify-start px-2 py-1 cursor-pointer overflow-hidden">
          {note?.text && (
            <p className="w-full text-left text-xs text-gray-800 leading-[1.4] line-clamp-2 break-words whitespace-pre-wrap m-0">
              {note.text}
            </p>
          )}
        </div>
      </InfoTooltip>
    </Popover>
  );
};

interface NotePopoverContentProps {
  note: { id: string; text: string } | null;
  workspaceId: number;
  nmId: number;
  date: string;
  onClose: () => void;
}

const NotePopoverContent = ({
  note,
  workspaceId,
  nmId,
  date,
  onClose,
}: NotePopoverContentProps) => {
  const { showToast } = useToast();
  const { mutateAsync: createNote } = useCreateNote(workspaceId, nmId);
  const { mutateAsync: updateNote } = useUpdateNote(workspaceId, nmId);
  const { mutateAsync: deleteNote } = useDeleteNote(workspaceId, nmId);
  const [text, setText] = useState(note?.text ?? '');

  const isEditing = !!note;

  function handleTextChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    setText(e.target.value);
  }

  async function handleSave() {
    const trimmed = text.trim();

    try {
      if (isEditing) {
        await updateNote({ id: note.id, text: trimmed });
      } else {
        await createNote({ date, text: trimmed });
      }

      onClose();
    } catch (error) {
      if (error instanceof Error) showToast(error.message, ToastType.Error);
    }
  }

  async function handleDelete() {
    if (!note) return;

    try {
      await deleteNote(note.id);
      onClose();
    } catch (error) {
      if (error instanceof Error) showToast(error.message, ToastType.Error);
    }
  }

  return (
    <div className="w-75">
      <div className="border-b border-b-gray-300 flex flex-col gap-2 p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-regular text-gray-700">
            {isEditing ? 'Редактирование заметки' : 'Создание заметки'}
          </span>
          {isEditing && (
            <Button variant="ghost-danger" size="sm" onClick={handleDelete}>
              Удалить
            </Button>
          )}
        </div>
        <Textarea
          className="min-h-0! text-xs bg-white!"
          rows={3}
          value={text}
          onChange={handleTextChange}
          autoFocus
        />
      </div>
      <div className="flex gap-4 p-3">
        <Button variant="primary" size="sm" fullWidth onClick={handleSave}>
          Сохранить
        </Button>
        <Button variant="outline" size="sm" fullWidth onClick={onClose}>
          Отмена
        </Button>
      </div>
    </div>
  );
};

export default NotesList;
