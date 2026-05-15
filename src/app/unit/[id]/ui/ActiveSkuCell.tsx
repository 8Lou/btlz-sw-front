import Checkbox from '@/shared/ui/checkbox/Checkbox';
import { useContext } from 'react';
import type { UnitRow } from '../model';
import { UnitDataContext } from '../model/dataContext';

interface Props {
  row: UnitRow;
}

const ActiveSkuCell = ({ row }: Props) => {
  const { toggleActiveSkuRow } = useContext(UnitDataContext);

  return (
    <div className="w-full h-full flex items-center justify-center">
      <Checkbox
        checked={Boolean(row.isActive)}
        onChange={(checked) => toggleActiveSkuRow(row, checked)}
      />
    </div>
  );
};

export default ActiveSkuCell;
