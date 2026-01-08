import { format } from 'date-fns';
import { CheckIcon, TrashIcon, XIcon } from 'lucide-react';
import { ExpenseRecord } from '@/features/unit/expense-accounting/model/types';
import ExpenseInputCell from './ExpenseInputCell';
import clsx from 'clsx';

export type CostChangeType = 'sebesRub' | 'markirovkaRub' | 'additionalCosts';

export type CostChangeParams = {
  barcode: string;
  field: CostChangeType;
  value: string;
};

interface Props {
  record: ExpenseRecord;
  onCostChange?: (params: CostChangeParams) => void;
  onSave?: () => void;
  onRemove?: () => void;
  errors?: string[];
}

export default function ExpenseRecordForm({
  record,
  onCostChange,
  onSave,
  onRemove,
  errors = [],
}: Props) {
  const date = format(record.dateFrom, 'dd.MM.yyyy');
  const isSaved = record.isSaved || false;

  function handleCostChange(params: CostChangeParams) {
    if (onCostChange) {
      onCostChange(params);
    }
  }

  return (
    <div
      className={clsx('bg-[#762ADA08] border px-5 py-3.5 rounded-lg', {
        'border-red-300': errors.length > 0,
        'border-[#0E84E31A]': errors.length === 0,
        'opacity-90': isSaved,
      })}
      aria-labelledby={`record-${date}-title`}
    >
      <div className="flex items-center justify-center relative h-8">
        <h3 id={`record-${date}-title`} className="text-sm font-semibold text-primary-active">
          {date}
        </h3>

        {/* Actions */}
        <div className="absolute right-0 flex gap-4">
          {!isSaved ? (
            <>
              <button
                onClick={onSave}
                aria-label="Сохранить запись"
                className="p-1 hover:bg-success-light rounded cursor-pointer"
                disabled={errors.length > 0}
              >
                <CheckIcon className="text-success" size={18} />
              </button>
              <button
                onClick={onRemove}
                aria-label="Отменить изменения"
                className="p-1 hover:bg-danger-light rounded cursor-pointer"
              >
                <XIcon className="text-danger" size={18} />
              </button>
            </>
          ) : (
            <button
              onClick={onRemove}
              aria-label="Удалить запись"
              className="p-1 hover:bg-gray-200 rounded cursor-pointer"
            >
              <TrashIcon size={18} />
            </button>
          )}
        </div>
      </div>

      {/* Errors */}
      {errors.length > 0 && (
        <div className="mb-3 p-2 bg-red-50 border border-red-200 rounded">
          <ul className="text-sm text-red-600">
            {errors.map((error, index) => (
              <li key={index}>• {error}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Expense Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-center text-body">
          <thead className="bg-neutral-secondary-medium">
            <tr>
              <th className="px-1.5 py-3 font-medium">Закупка</th>
              <th className="px-1.5 py-3 font-medium">Маркировка</th>
              <th className="px-1.5 py-3 font-medium">Доп. расходы</th>
            </tr>
          </thead>
          <tbody>
            {record.items.map((item) => (
              <tr key={item.barcode} className="bg-neutral-primary">
                <td className="px-1.5 py-1.5 h-11">
                  {/* TODO: Это замоканные поля ввода, будет изменено в рамках другого ПР. */}
                  <ExpenseInputCell
                    value={item.sebesRub?.toString() ?? ''}
                    onChange={(value) =>
                      handleCostChange({ barcode: item.barcode, field: 'sebesRub', value })
                    }
                    aria-label={`Стоимость закупки для ${item.barcode}`}
                    disabled={isSaved}
                  />
                </td>
                <td className="px-1.5 py-1.5 h-11">
                  <ExpenseInputCell
                    value={item.markirovkaRub?.toString() ?? ''}
                    onChange={(value) =>
                      handleCostChange({ barcode: item.barcode, field: 'markirovkaRub', value })
                    }
                    aria-label={`Стоимость маркировки для ${item.barcode}`}
                    disabled={isSaved}
                  />
                </td>
                <td className="px-1.5 py-1.5 h-11">
                  <ExpenseInputCell
                    value={item.additionalCosts?.toString() ?? ''}
                    onChange={(value) =>
                      handleCostChange({ barcode: item.barcode, field: 'additionalCosts', value })
                    }
                    aria-label={`Дополнительные расходы для ${item.barcode}`}
                    disabled={isSaved}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
