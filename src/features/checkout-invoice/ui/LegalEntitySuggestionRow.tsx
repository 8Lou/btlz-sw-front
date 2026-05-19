'use client';

import type { LegalEntity } from '@/entities/legal-entity';
import { SelectListRow } from '@/shared/ui/select-list-row';

interface Props {
  row: LegalEntity;
  onPick: (row: LegalEntity) => void;
}

const LIST_ITEM_BUTTON_CLASS =
  'w-full px-3 py-2 text-left text-sm text-gray-900 hover:bg-white/80';

export const LegalEntitySuggestionRow = ({ row, onPick }: Props) => {
  const handleSelect = () => {
    onPick(row);
  };

  return (
    <SelectListRow onSelect={handleSelect} buttonClassName={LIST_ITEM_BUTTON_CLASS}>
      {row.company_name}
    </SelectListRow>
  );
};
