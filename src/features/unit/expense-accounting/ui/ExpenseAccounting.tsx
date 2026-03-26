import { useEffect } from 'react';
import { ProductOption } from '../model/types';
import ExpenseAccountingSkeleton from './ExpenseAccountingSkeleton';
import ExpenseAccountingTable from './ExpenseAccountingTable';
import { useExpenseAccounting } from './useExpenseAccounting';

interface Props {
  workspaceId: number;
  nmId: number;
  productOptions: ProductOption[];
  disabled?: boolean;
  onClose?: () => void;
  onHasDraftChanges?: (hasDraftChange: boolean) => void;
  onMutationSuccess?: (nmId: number) => void;
}

export default function ExpenseAccounting({
  workspaceId,
  nmId,
  productOptions,
  disabled,
  onHasDraftChanges,
  onClose,
  onMutationSuccess,
}: Props) {
  const {
    data,
    isLoading,
    errors,
    occupiedDates,
    hasDraftChanges,
    handleAddRecord,
    handleCancelAddingRecord,
    handleUpdateCost,
    handleCreateRecord,
    handleRemoveRecord,
  } = useExpenseAccounting(workspaceId, nmId, productOptions, onMutationSuccess);

  useEffect(() => {
    onHasDraftChanges?.(hasDraftChanges);
  }, [hasDraftChanges, onHasDraftChanges]);

  if (isLoading) {
    return <ExpenseAccountingSkeleton elements={productOptions.length} />;
  }

  return (
    <div className="relative min-h-82">
      {disabled && (
        <div className="absolute right-10 bottom-2 bg-gray-100 px-4 text-center py-4 text-gray-500">
          Идёт перерасчёт...
        </div>
      )}
      <ExpenseAccountingTable
        data={data}
        occupiedDates={occupiedDates}
        disabled={disabled}
        onClose={onClose}
        onAddRecord={handleAddRecord}
        onCancelAddingRecord={handleCancelAddingRecord}
        onUpdateCost={handleUpdateCost}
        onCreateRecord={handleCreateRecord}
        onRemoveRecord={handleRemoveRecord}
        validationErrors={errors}
      />
    </div>
  );
}
