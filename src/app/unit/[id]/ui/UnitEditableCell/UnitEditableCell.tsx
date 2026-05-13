import { useWbCalculatorHandler } from '@/features/unit/wb-calculator/model/handlers';
import { EditableCell } from '@/shared/ui/table/cells/editable';
import { Cell } from '@tanstack/react-table';
import { use } from 'react';
import { UnitRow } from '../../model';
import { UnitDataContext } from '../../model/dataContext';
import { UnitEditingContext } from '../UnitTable';

interface Props {
  cell: Cell<UnitRow, number | null>;
  onSave?: (value: number | null) => Promise<void>;
}

const UnitEditableCell = ({ cell, onSave }: Props) => {
  if (!cell.column.columnDef.id) {
    throw new Error('Column ID is required for EditableCell');
  }

  const context = use(UnitEditingContext);
  const { updateRow } = use(UnitDataContext);
  const calc = useWbCalculatorHandler(cell.column.columnDef.id);
  const { mutateAsync } = calc(cell.row);
  const handleSave = async (value: number | null) => {
    if (value === cell.getValue() || value === undefined || value === null) {
      return;
    }

    const res = await mutateAsync(value);

    updateRow({
      ...cell.row.original,
      ...res,
    });
  };

  return (
    <EditableCell<UnitRow>
      cell={cell}
      onSave={onSave ?? handleSave}
      editableCellStore={context}
      format="percent"
      min={0}
      max={1}
    />
  );
}

export default UnitEditableCell;
