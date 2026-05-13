import { CheckIcon2, CrossIcon, TrashIcon } from '@/icons';
import { InfoTooltip } from '@/shared/ui/tooltip';
import clsx from 'clsx';
import { format } from 'date-fns';
import { InfoIcon } from 'lucide-react';
import React, { useCallback, useMemo } from 'react';
import { ExpenseItem, ExpenseRecord } from '../model/types';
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
  disabled?: boolean;
  isLast?: boolean;
  onCostChange?: (entryDate: Date, params: CostChangeParams) => void;
  onSave?: (entryDate: Date) => void;
  onCancel?: (entryDate: Date) => void;
  onRemove?: (entryDate: Date) => void;
  errors?: string[];
  inheritedItems?: ExpenseItem[];
}

function formatInheritedValue(value: number | null): string {
  if (value === null || value === undefined) return '';

  const parts = value.toFixed(2).split('.');
  const intPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const decPart = parts[1] === '00' ? '' : `,${parts[1]}`;

  return `${intPart}${decPart} р.`;
}

const ExpenseRecordFormComponent = ({
  record,
  disabled,
  isLast,
  onCostChange,
  onSave,
  onCancel,
  onRemove,
  errors = [],
  inheritedItems,
}: Props) => {
  const date = format(record.entryDate, 'dd.MM.yyyy');
  const isSaved = record.isSaved || false;
  const isFutureDate = record.entryDate > new Date();

  const inheritedMap = useMemo(() => {
    if (!inheritedItems) return null;

    const map = new Map<string, ExpenseItem>();

    for (const item of inheritedItems) {
      map.set(item.barcode, item);
    }

    return map;
  }, [inheritedItems]);

  const handleCostChange = useCallback(
    (params: CostChangeParams) => {
      onCostChange?.(record.entryDate, params);
    },
    [onCostChange, record.entryDate],
  );

  const handleSave = useCallback(() => {
    if (disabled) return;

    onSave?.(record.entryDate);
  }, [onSave, record.entryDate, disabled]);

  const handleCancel = useCallback(() => {
    onCancel?.(record.entryDate);
  }, [onCancel, record.entryDate]);

  const handleRemove = useCallback(() => {
    if (disabled) return;

    onRemove?.(record.entryDate);
  }, [onRemove, record.entryDate, disabled]);

  return (
    <div
      className={clsx('border px-5 py-3.5 rounded-lg', {
        'border-red-300': errors.length > 0,
        'border-[#0E84E31A]': errors.length === 0,
        'opacity-50 pointer-events-none': disabled,
        'bg-primary-500/7': !isSaved,
        'border-primary-500': !isSaved && errors.length === 0,
        'bg-primary-500/5': isSaved,
      })}
      aria-labelledby={`record-${date}-title`}
    >
      <div className="flex items-center justify-center relative h-8">
        {isFutureDate && (
          <div className="absolute left-0 flex gap-4">
            <InfoTooltip
              text="Перерасчет произойдет при наступлении этой даты"
              position="bottom"
              textWrap
            >
              <InfoIcon color="var(--color-gray-500)" width={16} height={16} />
            </InfoTooltip>
          </div>
        )}

        <h3 id={`record-${date}-title`} className="text-sm font-semibold text-primary-700">
          {date}
        </h3>

        <div className="absolute right-0 flex gap-4">
          {!isSaved ? (
            <>
              <button
                onClick={handleSave}
                aria-label="Сохранить запись"
                data-testid="expense-record-form-save-btn"
                className="p-1 hover:bg-success-light rounded cursor-pointer"
                disabled={errors.length > 0 || disabled}
              >
                <CheckIcon2 className="text-success" width={16} height={16} />
              </button>
              <Confirmation
                title="Отменить изменения?"
                confirmText="Да, отменить"
                cancelText="Нет"
                onConfirm={handleCancel}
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
          ) : isLast ? (
            <InfoTooltip text="Нельзя удалить последнюю запись" position="left">
              <button
                aria-label="Удалить запись"
                data-testid="expense-record-form-delete-btn"
                className="p-1 rounded cursor-not-allowed opacity-30"
                disabled
              >
                <TrashIcon />
              </button>
            </InfoTooltip>
          ) : (
            <Confirmation
              title="Удалить запись?"
              confirmText="Да, удалить"
              cancelText="Отмена"
              onConfirm={handleRemove}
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
      <div>
        <table className="w-full text-sm text-center text-body">
          <thead className="bg-neutral-secondary-medium">
            <tr>
              <th className="px-1.5 py-1 font-medium whitespace-nowrap">Закупка</th>
              <th className="px-1.5 py-1 font-medium whitespace-nowrap">Маркировка</th>
              <th className="px-1.5 py-1 font-medium whitespace-nowrap">Доп. расходы</th>
            </tr>
          </thead>
          <tbody>
            {record.items.map((item) => {
              const inherited = inheritedMap?.get(item.barcode) ?? null;
              const showInherited = !isSaved && inherited !== null;

              return (
                <tr key={item.barcode} className="bg-neutral-primary">
                  <td className="px-1.5 py-0.5 h-9">
                    <InheritedInputCell
                      value={item.sebesRub ?? ''}
                      onChange={(value) =>
                        handleCostChange({ barcode: item.barcode, field: 'sebesRub', value })
                      }
                      aria-label={`Стоимость закупки для ${item.barcode}`}
                      disabled={isSaved}
                      inheritedValue={showInherited ? inherited.sebesRub : null}
                    />
                  </td>
                  <td className="px-1.5 py-0.5 h-9">
                    <InheritedInputCell
                      value={item.markirovkaRub ?? ''}
                      onChange={(value) =>
                        handleCostChange({ barcode: item.barcode, field: 'markirovkaRub', value })
                      }
                      aria-label={`Стоимость маркировки для ${item.barcode}`}
                      disabled={isSaved}
                      inheritedValue={showInherited ? inherited.markirovkaRub : null}
                    />
                  </td>
                  <td className="px-1.5 py-0.5 h-9">
                    <InheritedInputCell
                      value={item.additionalCosts ?? ''}
                      onChange={(value) =>
                        handleCostChange({
                          barcode: item.barcode,
                          field: 'additionalCosts',
                          value,
                        })
                      }
                      aria-label={`Дополнительные расходы для ${item.barcode}`}
                      disabled={isSaved}
                      inheritedValue={showInherited ? inherited.additionalCosts : null}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const InheritedInputCell = ({
  inheritedValue,
  ...inputProps
}: {
  value: number | '' | null;
  onChange: (value: string) => void;
  disabled?: boolean;
  inheritedValue: number | null;
  'aria-label'?: string;
}) => {
  const hasInherited = inheritedValue !== null && inheritedValue !== undefined;
  const isEmpty = inputProps.value === '' || inputProps.value === null;
  const showTooltip = hasInherited && isEmpty;
  const placeholder = hasInherited ? formatInheritedValue(inheritedValue) : undefined;

  const input = <ExpenseInputCell {...inputProps} placeholder={placeholder} />;

  return (
    <InfoTooltip
      text="Если не заполнять, будет унаследовано значение с предыдущей даты"
      position="right"
      textWrap
      enabled={showTooltip}
    >
      {input}
    </InfoTooltip>
  );
}

function areEqual(prev: Props, next: Props) {
  if (prev.record.entryDate.getTime() !== next.record.entryDate.getTime()) return false;

  if (prev.record.isSaved !== next.record.isSaved) return false;

  if (prev.disabled !== next.disabled) return false;

  if (prev.isLast !== next.isLast) return false;

  const prevItems = prev.record.items;
  const nextItems = next.record.items;

  if (prevItems.length !== nextItems.length) return false;

  for (let i = 0; i < prevItems.length; i++) {
    const a = prevItems[i];
    const b = nextItems[i];

    if (
      a.barcode !== b.barcode ||
      a.sebesRub !== b.sebesRub ||
      a.markirovkaRub !== b.markirovkaRub ||
      a.additionalCosts !== b.additionalCosts
    ) {
      return false;
    }
  }

  const prevErrors = prev.errors || [];
  const nextErrors = next.errors || [];

  if (prevErrors.length !== nextErrors.length) return false;

  for (let i = 0; i < prevErrors.length; i++) {
    if (prevErrors[i] !== nextErrors[i]) return false;
  }

  const prevInherited = prev.inheritedItems;
  const nextInherited = next.inheritedItems;

  if (prevInherited === nextInherited) return true;

  if (!prevInherited || !nextInherited) return false;

  if (prevInherited.length !== nextInherited.length) return false;

  for (let i = 0; i < prevInherited.length; i++) {
    const a = prevInherited[i];
    const b = nextInherited[i];

    if (
      a.barcode !== b.barcode ||
      a.sebesRub !== b.sebesRub ||
      a.markirovkaRub !== b.markirovkaRub ||
      a.additionalCosts !== b.additionalCosts
    ) {
      return false;
    }
  }

  return true;
}

export default React.memo(ExpenseRecordFormComponent, areEqual);
