'use client';

import type { LegalEntity } from '@/entities/legal-entity';
import { SelectListRow } from '@/shared/ui/select-list-row';

interface Props {
  row: LegalEntity;
  onPick: (row: LegalEntity) => void;
}

const LIST_ITEM_BUTTON_CLASS =
  'w-full rounded px-2 py-1.5 text-left text-sm text-gray-800 hover:bg-white';

export const SavedLegalEntityRow = ({ row, onPick }: Props) => {
  const handleSelect = () => {
    onPick(row);
  };

  return (
    <SelectListRow onSelect={handleSelect} buttonClassName={LIST_ITEM_BUTTON_CLASS}>
      <span className="font-medium">{row.company_name}</span>
      <span className="mt-0.5 block text-xs text-gray-500">ИНН {row.inn}</span>
    </SelectListRow>
  );
};
