import {
  ExpenseAccountingData,
  ExpenseItem,
  ExpenseRecord,
} from '@/features/unit/expense-accounting/model/types';
import { isBefore, isSameDay } from 'date-fns';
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
    entryDate: Date,
    barcode: string,
    field: CostChangeType,
    value: number | null,
  ) => void;
  onCreateRecord?: (date: Date) => void;
  onRemoveRecord?: (date: Date) => void;
  validationErrors?: Record<string, string[]>;
}

function findInheritedItems(
  records: ExpenseRecord[],
  currentDate: Date,
): ExpenseItem[] | undefined {
  let bestRecord: ExpenseRecord | undefined;
  let bestDate: Date | undefined;

  for (const record of records) {
    if (!record.isSaved) continue;

    if (!isBefore(record.entryDate, currentDate)) continue;

    if (isSameDay(record.entryDate, currentDate)) continue;

    if (!bestDate || isBefore(bestDate, record.entryDate)) {
      bestDate = record.entryDate;
      bestRecord = record;
    }
  }

  return bestRecord?.items;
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
    (entryDate: Date, { barcode, field, value }: CostChangeParams) => {
      if (!onUpdateCost) return;

      let numValue: number | null = parseFloat(value);

      if (isNaN(numValue)) {
        numValue = null;
      }

      onUpdateCost(entryDate, barcode, field, numValue);
    },
    [onUpdateCost],
  );

  const emptyErrors = useMemo(() => [] as string[], []);

  const inheritedItemsMap = useMemo(() => {
    const map = new Map<number, ExpenseItem[] | undefined>();

    for (const record of records) {
      if (!record.isSaved) {
        map.set(record.entryDate.getTime(), findInheritedItems(records, record.entryDate));
      }
    }

    return map;
  }, [records]);

  return (
    <div className="flex gap-6 bg-white min-h-82">
      <div className="min-w-59 w-59 py-3 px-3 flex flex-col items-center bg-gray-100 border-r border-gray-300">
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
            const timeKey = record.entryDate.getTime();
            const errors = validationErrors[timeKey] ?? emptyErrors;
            const inheritedItems = inheritedItemsMap.get(timeKey);

            return (
              <ExpenseRecordForm
                key={timeKey}
                record={record}
                disabled={disabled}
                isLast={records.length === 1}
                onCostChange={handleCostChange}
                onSave={onCreateRecord}
                onCancel={onCancelAddingRecord}
                onRemove={onRemoveRecord}
                errors={errors}
                inheritedItems={inheritedItems}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
