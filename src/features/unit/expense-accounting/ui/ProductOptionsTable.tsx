import { ProductOption } from '@/features/unit/expense-accounting/model/types';

interface Props {
  options: ProductOption[];
}

export default function ProductOptionsTable({ options }: Props) {
  return (
    <div className="relative overflow-x-auto" data-testid="product-options-container">
      <table className="w-68.75 text-sm text-center text-body" data-testid="product-options-table">
        <thead className="text-sm text-body bg-neutral-secondary-medium">
          <tr>
            <th scope="col" className="px-2 py-3 h-11 font-medium">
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
              <td className="px-2 py-3 whitespace-nowrap font-medium">{option.techSize}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
