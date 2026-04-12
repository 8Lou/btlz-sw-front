import TableCell from '@/components/table/TableCell';
import { ChevronDownIcon } from '@/public/images/icons';
import { formatCurrencyRub } from '@/utils/format';
import useExpenseAccountingStore from '../model/useExpenseAccountingStore';

export default function CurrencyRubCellWithExpenseAccountingToggler({
  nmId,
  value,
}: {
  nmId: number;
  value: number | null;
}) {
  const { toggle } = useExpenseAccountingStore();

  if (value === null) {
    return (
      <TableCell className="cursor-pointer" onClick={() => toggle(nmId)}>
        <div className="flex h-full items-center justify-center">
          <span className="text-gray-400">Не указана</span>
        </div>
      </TableCell>
    );
  }

  return (
    <TableCell className="cursor-pointer" onClick={() => toggle(nmId)}>
      <div className="flex h-full items-center justify-center">
        {formatCurrencyRub(value)}
        <ChevronDownIcon className="ml-2" color="var(--color-gray-500)" />
      </div>
    </TableCell>
  );
}
