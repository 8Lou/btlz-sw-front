import { format, isBefore, isSameDay } from 'date-fns';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  useCreateExpenseAccounting,
  useDeleteExpenseAccounting,
  useExpenseAccountingDetail,
} from '../api/barcodes.hooks';
import type {
  ExpenseAccountingData,
  ExpenseItem,
  ExpenseRecord,
  ProductOption,
} from '../model/types';
import { CostChangeType } from './ExpenseRecordForm';

function findPreviousRecord(
  allRecords: ExpenseRecord[],
  targetDate: Date,
): ExpenseRecord | undefined {
  let best: ExpenseRecord | undefined;

  for (const record of allRecords) {
    if (!record.isSaved) continue;
    if (!isBefore(record.entryDate, targetDate)) continue;
    if (isSameDay(record.entryDate, targetDate)) continue;

    if (!best || isBefore(best.entryDate, record.entryDate)) {
      best = record;
    }
  }

  return best;
}

function applyInheritedValues(
  items: ExpenseItem[],
  inheritedItems: ExpenseItem[] | undefined,
): ExpenseItem[] {
  if (!inheritedItems || inheritedItems.length === 0) return items;

  const inheritedMap = new Map<string, ExpenseItem>();
  for (const item of inheritedItems) {
    inheritedMap.set(item.barcode, item);
  }

  return items.map((item) => {
    const inherited = inheritedMap.get(item.barcode);
    if (!inherited) return item;

    return {
      ...item,
      sebesRub: item.sebesRub ?? inherited.sebesRub,
      markirovkaRub: item.markirovkaRub ?? inherited.markirovkaRub,
      additionalCosts: item.additionalCosts ?? inherited.additionalCosts,
    };
  });
}

export const useExpenseAccounting = (
  workspaceId: number,
  nmId: number,
  options: ProductOption[],
  onMutationSuccess?: (nmId: number) => void,
) => {
  const [serverRecords, setServerRecords] = useState<ExpenseRecord[]>([]);
  const [draftRecords, setDraftRecords] = useState<ExpenseRecord[]>([]);

  const { data: serverData, isLoading } = useExpenseAccountingDetail(workspaceId, nmId);

  const occupiedDates = useMemo(
    () => serverData?.occupiedDates.map((d) => new Date(d)) || [],
    [serverData],
  );

  useEffect(() => {
    if (serverData && serverData.items) {
      setServerRecords(serverData.items.map((record) => ({ ...record, isSaved: true })));
    }
  }, [serverData]);

  const mergedRecords = useMemo(() => {
    const notSavedDraftRecords = draftRecords.filter((draft) => !draft.isSaved);
    const savedDraftRecords = draftRecords.filter((draft) => draft.isSaved);
    const serverRecordsWithoutDraft = serverRecords.filter(
      (server) => !draftRecords.some((draft) => isSameDay(draft.entryDate, server.entryDate)),
    );
    return [...notSavedDraftRecords, ...savedDraftRecords, ...serverRecordsWithoutDraft];
  }, [serverRecords, draftRecords]);

  const hasDraftChanges = useMemo(() => {
    return draftRecords.some((r) => !r.isSaved);
  }, [draftRecords]);

  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const createMutation = useCreateExpenseAccounting(workspaceId);
  const deleteExpenseMutation = useDeleteExpenseAccounting(workspaceId);

  const handleAddRecord = useCallback(
    (date: Date) => {
      const existingRecord = serverRecords.find((r) => isSameDay(r.entryDate, date));

      const newRecord: ExpenseRecord = {
        entryDate: date,
        items: options.map((option) => {
          const existingItem = existingRecord?.items.find((i) => i.barcode === option.barcode);
          return {
            barcode: option.barcode,
            additionalCosts: existingItem?.additionalCosts ?? null,
            markirovkaRub: existingItem?.markirovkaRub ?? null,
            sebesRub: existingItem?.sebesRub ?? null,
          };
        }),
        isSaved: false,
      };

      setDraftRecords((prev) => {
        const filtered = prev.filter((r) => !isSameDay(r.entryDate, date));
        return [newRecord, ...filtered];
      });
    },
    [options, serverRecords],
  );

  const handleCancelAddingRecord = useCallback((entryDate: Date) => {
    setDraftRecords((prev) => prev.filter((r) => !isSameDay(r.entryDate, entryDate)));
  }, []);

  const handleUpdateCost = useCallback(
    (entryDate: Date, barcode: string, field: CostChangeType, value: number | null) => {
      setDraftRecords((prev) =>
        prev.map((record) => {
          if (isSameDay(record.entryDate, entryDate)) {
            return {
              ...record,
              items: record.items.map((item) =>
                item.barcode === barcode
                  ? {
                      ...item,
                      [field]: value,
                    }
                  : item,
              ),
            };
          }
          return record;
        }),
      );

      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[entryDate.getTime()];
        return newErrors;
      });
    },
    [],
  );

  const handleCreateRecord = useCallback(
    async (recordDateFrom: Date) => {
      const recordToCreate = draftRecords.find((r) => isSameDay(r.entryDate, recordDateFrom));
      if (!recordToCreate || recordToCreate.isSaved) return;

      const allRecords = mergedRecords;
      const previousRecord = findPreviousRecord(allRecords, recordDateFrom);
      const itemsWithInherited = applyInheritedValues(recordToCreate.items, previousRecord?.items);

      const recordErrors: string[] = [];

      if (
        !itemsWithInherited.some(
          (item) => item.additionalCosts || item.markirovkaRub || item.sebesRub,
        )
      ) {
        recordErrors.push('Нужно заполнить хотя бы одно поле');
      }

      if (recordErrors.length > 0) {
        setErrors((prev) => ({
          ...prev,
          [recordDateFrom.getTime()]: recordErrors,
        }));
        return;
      }

      setDraftRecords((prev) =>
        prev.map((r) =>
          isSameDay(r.entryDate, recordDateFrom)
            ? { ...r, items: itemsWithInherited, isSaved: true }
            : r,
        ),
      );

      try {
        await createMutation.mutateAsync({
          nmId,
          entryDate: format(recordToCreate.entryDate, 'yyyy-MM-dd'),
          items: itemsWithInherited,
        });

        setErrors((prev) => {
          const newErrors = { ...prev };
          delete newErrors[recordDateFrom.getTime()];
          return newErrors;
        });

        onMutationSuccess?.(nmId);
      } catch (error: unknown) {
        setDraftRecords((prev) =>
          prev.map((r) => (isSameDay(r.entryDate, recordDateFrom) ? { ...r, isSaved: false } : r)),
        );
        console.warn(error);
        setErrors((prev) => ({
          ...prev,
          [recordDateFrom.getTime()]: ['Ошибка при сохранении на сервере'],
        }));
      }
    },
    [nmId, draftRecords, mergedRecords, createMutation],
  );

  const handleRemoveRecord = useCallback(
    (recordDateFrom: Date) => {
      deleteExpenseMutation.mutate(
        {
          nmId,
          entryDate: format(recordDateFrom, 'yyyy-MM-dd'),
        },
        {
          onSuccess: () => {
            setDraftRecords((prev) =>
              prev.filter((draft) => !isSameDay(draft.entryDate, recordDateFrom)),
            );
            onMutationSuccess?.(nmId);
          },
        },
      );
    },
    [deleteExpenseMutation, nmId],
  );

  const tableData: ExpenseAccountingData = {
    options,
    records: mergedRecords,
  };

  return {
    data: tableData,
    isLoading,
    errors,
    occupiedDates,
    hasDraftChanges,
    handleAddRecord,
    handleCancelAddingRecord,
    handleUpdateCost,
    handleCreateRecord,
    handleRemoveRecord,
  };
};
