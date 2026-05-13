'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { RowPinningState } from '@tanstack/react-table';
import {
  createPromotion,
  deletePromotion,
  getPromotions,
  updatePromotion,
} from '@/app/promotions/[id]/api/promotions.api';
import type { PromotionRow, UpdateWbPromotionRequestDto } from '@/app/promotions/[id]/types';
import {
  buildPromotionCreatePayload,
  buildPromotionUpdatePayload,
  mergePromotionRowById,
} from '@/app/promotions/[id]/utils/upsertRow';
import { useRequestErrorToast } from '@/hooks/useRequestErrorToast';

const DRAFT_ROW_ID = 'draft-promotion-row';

export function usePromotionsTable(workspaceId: number | null) {
  const handleRequestError = useRequestErrorToast();
  const [rows, setRows] = useState<PromotionRow[]>([]);
  const [draftRow, setDraftRow] = useState<PromotionRow | null>(null);
  const [rowPinning, setRowPinning] = useState<RowPinningState>({});
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchPromotions = useCallback(
    async (options?: { background?: boolean }) => {
      const background = options?.background ?? false;

      if (!workspaceId || Number.isNaN(workspaceId)) {
        setRows([]);
        setIsLoading(false);

        return;
      }

      try {
        if (!background) {
          setIsLoading(true);
        }

        const response = await getPromotions(workspaceId);

        setRows(response.items ?? []);
      } catch (error) {
        handleRequestError(error, 'Не удалось загрузить раздачи');
      } finally {
        if (!background) {
          setIsLoading(false);
        }
      }
    },
    [handleRequestError, workspaceId],
  );

  useEffect(() => {
    fetchPromotions();
  }, [fetchPromotions]);

  const createDraftRow = useCallback(() => {
    setDraftRow((current) => {
      if (current) return current;

      return {
        id: DRAFT_ROW_ID,
        barcode: null,
        vendorCode: null,
        title: null,
        brand: null,
        subjectName: null,
        date: null,
        nmId: null,
        count: null,
        priceWithSpp: null,
        sid: DRAFT_ROW_ID,
        srid: '',
        photoUrl: '',
        promosType: null,
        promoProductCost: null,
        promoBuyoutCost: null,
        promoTotalCost: null,
        comment: '',
        contractor: '',
        review: false,
        cashback: false,
        isReturned: null,
        spp: null,
        priceWithoutSpp: null,
        sum: null,
      };
    });
    setRowPinning({ top: [DRAFT_ROW_ID] });
  }, []);

  const changeDraftRow = useCallback((updates: Partial<PromotionRow>) => {
    setDraftRow((current) => (current ? { ...current, ...updates } : current));
  }, []);

  const closeDraftRow = useCallback(() => {
    setDraftRow(null);
    setRowPinning({});
  }, []);

  const confirmDraftRow = useCallback(async () => {
    if (!workspaceId || Number.isNaN(workspaceId) || !draftRow) return;

    const payload = buildPromotionCreatePayload(draftRow);

    if (!payload) return;

    try {
      await createPromotion(workspaceId, payload);
      closeDraftRow();
      await fetchPromotions({ background: true });
    } catch (error) {
      handleRequestError(error, 'Не удалось создать раздачу');
    }
  }, [workspaceId, draftRow, closeDraftRow, fetchPromotions, handleRequestError]);

  const updateRow = useCallback((rowId: string, updates: Partial<PromotionRow>) => {
    setRows((current) => mergePromotionRowById(current, rowId, updates));
  }, []);

  const upsertRow = useCallback(
    async (row: PromotionRow, updates: Partial<PromotionRow>) => {
      if (!workspaceId || Number.isNaN(workspaceId)) return;

      try {
        const payload: UpdateWbPromotionRequestDto = buildPromotionUpdatePayload(updates);
        const response = await updatePromotion(row.id, workspaceId, payload);

        updateRow(row.id, response.item);
      } catch (error) {
        handleRequestError(error, 'Не удалось сохранить изменения');
      }
    },
    [handleRequestError, workspaceId, updateRow],
  );

  const deleteRow = useCallback(
    async (row: PromotionRow) => {
      if (!workspaceId || Number.isNaN(workspaceId)) return;

      if (row.id === DRAFT_ROW_ID) return;

      try {
        const response = await deletePromotion(workspaceId, row.id);

        if (!response.success) {
          handleRequestError(undefined, 'Не удалось удалить раздачу');

          return;
        }

        setRows((current) => current.filter((r) => r.id !== row.id));
      } catch (error) {
        handleRequestError(error, 'Не удалось удалить раздачу');
      }
    },
    [handleRequestError, workspaceId],
  );

  const tableData = useMemo(() => (draftRow ? [draftRow, ...rows] : rows), [draftRow, rows]);

  return {
    tableData,
    hasRows: rows.length > 0,
    draftRow,
    rowPinning,
    isLoading,
    createDraftRow,
    changeDraftRow,
    closeDraftRow,
    confirmDraftRow,
    upsertRow,
    deleteRow,
    updateRow,
    setRowPinning,
  };
}
