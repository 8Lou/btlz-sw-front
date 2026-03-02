import { ProductOption } from '@/features/unit/expense-accounting/model/types';
import { InfoTooltip } from '@/shared/ui/tooltip';

interface Props {
  options: ProductOption[];
}

export default function ProductOptionsTable({ options }: Props) {
  return (
    <div className="w-full relative overflow-x-auto" data-testid="product-options-container">
      <table
        className="w-full table-fixed text-sm text-center text-body"
        data-testid="product-options-table"
      >
        <thead className="text-sm text-body bg-neutral-secondary-medium">
          <tr>
            <th scope="col" className="w-30 px-2 py-3 h-11 font-medium">
              Бар-код
            </th>
            <th scope="col" className="px-2 py-3 h-11 font-medium">
              Размер
            </th>
          </tr>
        </thead>
        <tbody>
          {options.map((option) => (
            <tr
              key={option.barcode}
              className="bg-neutral-primary"
              data-testid={`product-option-row-${option.barcode}`}
            >
              <td className="px-2 py-3 whitespace-nowrap font-medium">{option.barcode}</td>
              <td className="px-2 py-3 whitespace-nowrap font-medium">
                <InfoTooltip text={option.techSize} position="right">
                  <div className="truncate">{option.techSize}</div>
                </InfoTooltip>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
