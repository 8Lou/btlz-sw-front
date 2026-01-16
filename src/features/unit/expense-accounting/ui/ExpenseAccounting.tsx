import { useEffect } from 'react';
import { ProductOption } from '../model/types';
import ExpenseAccountingSkeleton from './ExpenseAccountingSkeleton';
import ExpenseAccountingTable from './ExpenseAccountingTable';
import { useExpenseAccounting } from './useExpenseAccounting';

interface Props {
  workspaceId: number;
  nmId: number;
  productOptions: ProductOption[];
  onClose?: () => void;
  onHasDraftChanges?: (hasDraftChange: boolean) => void;
}

export default function ExpenseAccounting({
  workspaceId,
  nmId,
  productOptions,
  onHasDraftChanges,
  onClose,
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
  } = useExpenseAccounting(workspaceId, nmId, productOptions);

  useEffect(() => {
    onHasDraftChanges?.(hasDraftChanges);
  }, [hasDraftChanges, onHasDraftChanges]);

  if (isLoading) {
    return <ExpenseAccountingSkeleton elements={productOptions.length} />;
  }

  return (
    <ExpenseAccountingTable
      data={data}
      occupiedDates={occupiedDates}
      onClose={onClose}
      onAddRecord={handleAddRecord}
      onCancelAddingRecord={handleCancelAddingRecord}
      onUpdateCost={handleUpdateCost}
      onCreateRecord={handleCreateRecord}
      onRemoveRecord={handleRemoveRecord}
      validationErrors={errors}
    />
  );
}
