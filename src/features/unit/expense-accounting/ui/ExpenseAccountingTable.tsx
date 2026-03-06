import { ExpenseAccountingData } from '@/features/unit/expense-accounting/model/types';
import { useCallback, useMemo } from 'react';
import CloseButton from './CloseButton';
import ExpenseRecordForm, { CostChangeParams, CostChangeType } from './ExpenseRecordForm';
import PlusButton from './PlusButton';
import ProductOptionsTable from './ProductOptionsTable';

interface Props {
  data: ExpenseAccountingData;
  occupiedDates?: Date[];
  disabled?: boolean;
  onClose?: () => void;
  onAddRecord?: (date: Date) => void;
  onCancelAddingRecord?: (date: Date) => void;
  onUpdateCost?: (
    dateFrom: Date,
    barcode: string,
    field: CostChangeType,
    value: number | null,
  ) => void;
  onCreateRecord?: (date: Date) => void;
  onRemoveRecord?: (date: Date) => void;
  validationErrors?: Record<string, string[]>;
}

export default function ExpenseAccountingTable({
  data,
  occupiedDates = [],
  disabled,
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

  const emptyErrors = useMemo(() => [] as string[], []);

  return (
    <div className="flex gap-6 bg-white min-h-82">
      <div className="min-w-59 w-59 py-3 px-3 flex flex-col items-center bg-gray-100 border border-gray-300">
        <div className="w-full h-11">
          <div>{onClose && <CloseButton onClick={onClose} />}</div>
        </div>

        <ProductOptionsTable options={options} />
      </div>

      <div className="flex gap-3.5 py-3.5 overflow-x-auto">
        <PlusButton
          occupiedDates={occupiedDates}
          onDate={onAddRecord ?? (() => {})}
          disabled={disabled}
        />
        <div className="flex gap-3.5">
          {records.map((record) => {
            const timeKey = record.dateFrom.getTime();
            const errors = validationErrors[timeKey] ?? emptyErrors;

            return (
              <ExpenseRecordForm
                key={timeKey}
                record={record}
                disabled={disabled}
                onCostChange={handleCostChange}
                onSave={onCreateRecord}
                onCancel={onCancelAddingRecord}
                onRemove={onRemoveRecord}
                errors={errors}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
