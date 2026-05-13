import type { ChecklistRow } from '@/app/checklist/[id]/model/ChecklistRow';
import { Row, Table } from '@tanstack/react-table';
import type { MouseEvent } from 'react';

export default function ChecklistRowSelectorCell({
  value,
  row,
  table,
}: {
  value: string;
  row: Row<ChecklistRow>;
  table: Table<ChecklistRow>;
}) {
  const text = value != null && String(value).trim() !== '' ? String(value) : '—';

  const handleClick = (e: MouseEvent) => {
    if (e.shiftKey) {
      row.toggleSelected();

      return;
    }

    const isSelected = row.getIsSelected();

    table.resetRowSelection();

    if (!isSelected) {
      row.toggleSelected(true);
    }
  };

  return (
    <button
      type="button"
      className="checklist-row-selector-btn w-full h-full flex items-center justify-center text-sm font-medium text-gray-900 text-center cursor-pointer border-0 appearance-none bg-inherit"
      onClick={handleClick}
    >
      {text}
    </button>
  );
}
