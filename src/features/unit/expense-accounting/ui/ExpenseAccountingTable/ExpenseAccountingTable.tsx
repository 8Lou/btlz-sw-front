import { useCallback } from 'react';
import { ExpenseAccountingData } from '@/features/unit/expense-accounting/model/types';
import CloseButton from '../shared/CloseButton';
import PlusButton from '../shared/PlusButton';
import ExpenseRecordForm, { CostChangeParams, CostChangeType } from './components/ExpenseRecordForm';
import ProductOptionsTable from './components/ProductOptionsTable';

interface Props {
  data: ExpenseAccountingData;
  onClose?: () => void;
  onAddRecord?: () => void;
  onUpdateCost?: (recordId: number, barcode: string, field: CostChangeType, value: number) => void;
  onSaveRecord?: (recordId: number) => void;
  onRemoveRecord?: (recordId: number) => void;
  validationErrors?: Record<string, string[]>;
}

export default function ExpenseAccountingTable({
  data,
  onClose,
  onAddRecord,
  onUpdateCost,
  onSaveRecord,
  onRemoveRecord,
  validationErrors = {},
}: Props) {
  const { options, records } = data;

  const handleCostChange = useCallback(
    (recordId: number, { barcode, field, value }: CostChangeParams) => {
      if (!onUpdateCost) return;

      const numValue = parseFloat(value);
      if (isNaN(numValue)) return;

      onUpdateCost(recordId, barcode, field, numValue);
    },
    [onUpdateCost],
  );

  function handleAddRecord() {
    if (onAddRecord) {
      onAddRecord();
    }
  }

  return (
    <div className="flex gap-6">
      {/* Left column: Options */}
      <div className="w-[400px] py-4 px-11 flex flex-col items-center bg-gray-100 border border-gray-300">
        <div className="h-11">
          <div className="w-[280px]">{onClose && <CloseButton onClick={onClose} />}</div>
        </div>

        <ProductOptionsTable options={options} />
      </div>

      {/* Right column: Expense Accounting */}
      <div className="flex overflow-auto gap-3.5">
        <PlusButton onClick={handleAddRecord} />
        <div className="flex gap-3.5">
          {records.map((record) => (
            <ExpenseRecordForm
              key={record.id}
              record={record}
              onCostChange={(params) => handleCostChange(record.id, params)}
              onSave={onSaveRecord && (() => onSaveRecord(record.id))}
              onRemove={onRemoveRecord && (() => onRemoveRecord(record.id))}
              errors={validationErrors[record.id] || []}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
