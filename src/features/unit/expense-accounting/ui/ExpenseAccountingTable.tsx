import { ExpenseAccountingData } from '@/features/unit/expense-accounting/model/types';
import { useCallback } from 'react';
import CloseButton from './CloseButton';
import ExpenseRecordForm, { CostChangeParams, CostChangeType } from './ExpenseRecordForm';
import PlusButton from './PlusButton';
import ProductOptionsTable from './ProductOptionsTable';

interface Props {
  data: ExpenseAccountingData;
  occupiedDates?: Date[];
  onClose?: () => void;
  onAddRecord?: (date: Date) => void;
  onCancelAddingRecord?: (date: Date) => void;
  onUpdateCost?: (dateFrom: Date, barcode: string, field: CostChangeType, value: number | null) => void;
  onCreateRecord?: (date: Date) => void;
  onRemoveRecord?: (date: Date) => void;
  validationErrors?: Record<string, string[]>;
}

export default function ExpenseAccountingTable({
  data,
  occupiedDates = [],
  onClose,
  onAddRecord,
  onCancelAddingRecord,
  onUpdateCost,
  onCreateRecord,
  onRemoveRecord,
  validationErrors = {},
}: Props) {
  const { options, records } = data;

  const handleCostChange = useCallback(
    (dateFrom: Date, { barcode, field, value }: CostChangeParams) => {
      if (!onUpdateCost) return;

      let numValue: number | null = parseFloat(value);
      if (isNaN(numValue)) {
        numValue = null;
      }

      onUpdateCost(dateFrom, barcode, field, numValue);
    },
    [onUpdateCost],
  );

  function handleAddRecord(date: Date) {
    if (onAddRecord) {
      onAddRecord(date);
    }
  }

  return (
    <div className="flex gap-6 bg-white">
      {/* Left column: Options */}
      <div className="min-w-100.25 w-100.25 py-4 px-11 flex flex-col items-center bg-gray-100 border border-gray-300">
        <div className="h-11">
          <div className="w-70">{onClose && <CloseButton onClick={onClose} />}</div>
        </div>

        <ProductOptionsTable options={options} />
      </div>

      {/* Right column: Expense Accounting */}
      <div className="flex overflow-auto gap-3.5 py-3.5">
        <PlusButton occupiedDates={occupiedDates} onDate={handleAddRecord} />
        <div className="flex gap-3.5">
          {records.map((record) => (
            <ExpenseRecordForm
              key={record.dateFrom.getTime()}
              record={record}
              onCostChange={(params) => handleCostChange(record.dateFrom, params)}
              onSave={onCreateRecord && (() => onCreateRecord(record.dateFrom))}
              onCancel={onCancelAddingRecord && (() => onCancelAddingRecord(record.dateFrom))}
              onRemove={onRemoveRecord && (() => onRemoveRecord(record.dateFrom))}
              errors={validationErrors[record.dateFrom.getTime()] || []}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
