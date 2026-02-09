import { ExpenseRecord } from '../model/types';
import clsx from 'clsx';
import { format } from 'date-fns';
import { CheckIcon2, TrashIcon, CrossIcon } from '@/icons';
import { useCallback } from 'react';
import Confirmation from './Confirmation';
import ExpenseInputCell from './ExpenseInputCell';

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
  onCancel?: () => void;
  onRemove?: () => void;
  errors?: string[];
}

export default function ExpenseRecordForm({
  record,
  onCostChange,
  onSave,
  onCancel,
  onRemove,
  errors = [],
}: Props) {
  const date = format(record.dateFrom, 'dd.MM.yyyy');
  const isSaved = record.isSaved || false;

  const handleCostChange = useCallback(
    (params: CostChangeParams) => {
      if (onCostChange) {
        onCostChange(params);
      }
    },
    [onCostChange],
  );

  return (
    <div
      className={clsx('bg-[var(--color-primary-500)08] border px-5 py-3.5 rounded-lg', {
        'border-red-300': errors.length > 0,
        'border-[#0E84E31A]': errors.length === 0,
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
                data-testid="expense-record-form-save-btn"
                className="p-1 hover:bg-success-light rounded cursor-pointer"
                disabled={errors.length > 0}
              >
                <CheckIcon2 className="text-success" width={16} height={16} />
              </button>
              <Confirmation
                title="Отменить изменения?"
                confirmText="Да, отменить"
                cancelText="Нет"
                onConfirm={onCancel}
              >
                <button
                  aria-label="Отменить изменения"
                  data-testid="expense-record-form-cancel-btn"
                  className="p-1 hover:bg-danger-light rounded cursor-pointer"
                >
                  <CrossIcon className="text-danger" width={16} height={16} />
                </button>
              </Confirmation>
            </>
          ) : (
            <Confirmation
              title="Удалить запись?"
              confirmText="Да, удалить"
              cancelText="Отмена"
              onConfirm={onRemove}
            >
              <button
                aria-label="Удалить запись"
                data-testid="expense-record-form-delete-btn"
                className="p-1 hover:bg-gray-200 rounded cursor-pointer"
              >
                <TrashIcon />
              </button>
            </Confirmation>
          )}
        </div>
      </div>

      {/* Errors */}
      {errors.length > 0 && (
        <div className="mb-3 p-2 bg-red-50 border border-red-200 rounded">
          <ul className="text-sm text-red-600">
            {errors.map((error, index) => (
              <li data-testid={`expense-record-error-${index}`} key={index}>
                • {error}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Expense Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-center text-body">
          <thead className="bg-neutral-secondary-medium">
            <tr>
              <th className="px-1.5 py-3 font-medium whitespace-nowrap">Закупка</th>
              <th className="px-1.5 py-3 font-medium whitespace-nowrap">Маркировка</th>
              <th className="px-1.5 py-3 font-medium whitespace-nowrap">Доп. расходы</th>
            </tr>
          </thead>
          <tbody>
            {record.items.map((item) => (
              <tr key={item.barcode} className="bg-neutral-primary">
                <td className="px-1.5 py-1.5 h-11">
                  <ExpenseInputCell
                    value={item.sebesRub ?? ''}
                    onChange={(value) =>
                      handleCostChange({ barcode: item.barcode, field: 'sebesRub', value })
                    }
                    aria-label={`Стоимость закупки для ${item.barcode}`}
                    disabled={isSaved}
                  />
                </td>
                <td className="px-1.5 py-1.5 h-11">
                  <ExpenseInputCell
                    value={item.markirovkaRub ?? ''}
                    onChange={(value) =>
                      handleCostChange({ barcode: item.barcode, field: 'markirovkaRub', value })
                    }
                    aria-label={`Стоимость маркировки для ${item.barcode}`}
                    disabled={isSaved}
                  />
                </td>
                <td className="px-1.5 py-1.5 h-11">
                  <ExpenseInputCell
                    value={item.additionalCosts ?? ''}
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
