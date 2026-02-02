import TableCell from '@/components/table/TableCell';
import { ChevronDownIcon } from '@/icons';
import useExpenseAccountingStore from '../../model/useExpenseAccounting';

type Props = {
  nmId: number;
};

/**
 * Component for displaying SKU cell.
 */
function SkuCell({ nmId }: Props) {
  const { toggle: open } = useExpenseAccountingStore();

  return (
    <>
      <TableCell className="cursor-pointer" onClick={() => open(nmId)}>
        <div className="flex h-full items-center justify-center">
          {nmId} <ChevronDownIcon className="ml-2" color="#99a1b7" />
        </div>
      </TableCell>
    </>
  );
}

export default SkuCell;
