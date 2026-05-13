import { ProductOption } from '@/features/unit/expense-accounting/model/types';
import { InfoTooltip } from '@/shared/ui/tooltip';
import { useRef, useState, useEffect } from 'react';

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
            <th scope="col" className="w-30 px-2 py-1 h-9 font-medium">
              Бар-код
            </th>
            <th scope="col" className="px-2 py-1 h-9 font-medium">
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
              <td className="px-2 py-1 h-9 whitespace-nowrap font-medium">{option.barcode}</td>
              <td className="px-2 py-1 h-9 whitespace-nowrap font-medium">
                <TruncatedTooltip text={option.techSize}>{option.techSize}</TruncatedTooltip>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const TruncatedTooltip = ({ text, children }: { text: string; children: React.ReactNode }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [isTruncated, setIsTruncated] = useState(false);

  useEffect(() => {
    const el = ref.current;

    if (el) {
      setIsTruncated(el.scrollWidth > el.clientWidth);
    }
  }, [text]);

  return (
    <InfoTooltip enabled={isTruncated} text={text} position="right">
      <div ref={ref} className="truncate overflow-hidden max-w-full">
        {children}
      </div>
    </InfoTooltip>
  );
}
