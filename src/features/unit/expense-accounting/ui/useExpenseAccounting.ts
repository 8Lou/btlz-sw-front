import { format, isSameDay } from 'date-fns';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  useCreateExpenseAccounting,
  useDeleteExpenseAccounting,
  useExpenseAccountingDetail,
} from '../api/barcodes.hooks';
import type { ExpenseAccountingData, ExpenseRecord, ProductOption } from '../model/types';
import { CostChangeType } from './ExpenseRecordForm';

export const useExpenseAccounting = (
  workspaceId: number,
  nmId: number,
  options: ProductOption[],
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
      (server) => !draftRecords.some((draft) => isSameDay(draft.dateFrom, server.dateFrom)),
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
      const newRecord: ExpenseRecord = {
        dateFrom: date,
        items: options.map((option) => {
          return {
            barcode: option.barcode,
            additionalCosts: null,
            markirovkaRub: null,
            sebesRub: null,
          };
        }),
        isSaved: false,
      };

      setDraftRecords((prev) => {
        const filtered = prev.filter((r) => !isSameDay(r.dateFrom, date));
        return [newRecord, ...filtered];
      });
    },
    [options],
  );

  const handleCancelAddingRecord = useCallback((dateFrom: Date) => {
    setDraftRecords((prev) => prev.filter((r) => !isSameDay(r.dateFrom, dateFrom)));
  }, []);

  const handleUpdateCost = useCallback(
    (dateFrom: Date, barcode: string, field: CostChangeType, value: number | null) => {
      setDraftRecords((prev) =>
        prev.map((record) => {
          if (isSameDay(record.dateFrom, dateFrom)) {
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
        delete newErrors[dateFrom.getTime()];
        return newErrors;
      });
    },
    [],
  );

  const handleCreateRecord = useCallback(
    async (recordDateFrom: Date) => {
      const recordToCreate = draftRecords.find((r) => isSameDay(r.dateFrom, recordDateFrom));
      if (!recordToCreate || recordToCreate.isSaved) return;

      const recordErrors: string[] = [];

      if (
        !recordToCreate.items.some(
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
        prev.map((r) => (isSameDay(r.dateFrom, recordDateFrom) ? { ...r, isSaved: true } : r)),
      );

      try {
        await createMutation.mutateAsync({
          nmId,
          dateFrom: format(recordToCreate.dateFrom, 'yyyy-MM-dd'),
          items: recordToCreate.items,
        });

        setErrors((prev) => {
          const newErrors = { ...prev };
          delete newErrors[recordDateFrom.getTime()];
          return newErrors;
        });
      } catch (error: unknown) {
        setDraftRecords((prev) =>
          prev.map((r) => (isSameDay(r.dateFrom, recordDateFrom) ? { ...r, isSaved: false } : r)),
        );
        console.warn(error);
        setErrors((prev) => ({
          ...prev,
          [recordDateFrom.getTime()]: ['Ошибка при сохранении на сервере'],
        }));
      }
    },
    [nmId, draftRecords, createMutation],
  );

  const handleRemoveRecord = useCallback(
    (recordDateFrom: Date) => {
      deleteExpenseMutation.mutate(
        {
          nmId,
          dateFrom: format(recordDateFrom, 'yyyy-MM-dd'),
        },
        {
          onSuccess: () => {
            setDraftRecords((prev) =>
              prev.filter((draft) => !isSameDay(draft.dateFrom, recordDateFrom)),
            );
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
