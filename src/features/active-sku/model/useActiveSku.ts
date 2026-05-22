import {
  getWbCardsFilterTrackedSummary,
  updateWbCardsFilterTracked,
  type WbCardsFilterTrackedCabinetLimits,
  type WbCardsFilterTrackedItem,
  type WbCardsFilterTrackedResponse,
  type WbCardsFilterTrackedSummary,
} from '@/api';
import { useRequestErrorToast } from '@/hooks/useRequestErrorToast';
import { useCallback, useEffect, useState } from 'react';

export type ActiveSkuSaveResult = Pick<WbCardsFilterTrackedResponse, 'skipped'> &
  Pick<WbCardsFilterTrackedSummary, 'cabinets'> & {
    applied: number;
  };

type ActiveSkuToggleRow = Pick<WbCardsFilterTrackedItem, 'sid' | 'nmId'> & {
  isActive?: boolean | null;
};

interface ActiveSkuDraft extends WbCardsFilterTrackedItem {
  originalIsActive: boolean;
}

const getActiveSkuDraftKey = (sid: string, nmId: string | number) => `${sid}|${nmId}`;

const mapSummaryToCabinets = (
  summary: WbCardsFilterTrackedSummary,
): WbCardsFilterTrackedCabinetLimits[] => summary.cabinets ?? [];

const mapResponseToSaveResult = (response: WbCardsFilterTrackedResponse): ActiveSkuSaveResult => ({
  applied: response.applied.length,
  skipped: response.skipped,
  cabinets: response.summary.cabinets,
});

export function useActiveSku({
  workspaceId,
  patchRow,
  enabled = true,
}: {
  workspaceId?: number;
  patchRow: (nmId: string | number, patch: Record<string, unknown>, sid?: string) => void;
  enabled?: boolean;
}) {
  const [summary, setSummary] = useState<WbCardsFilterTrackedSummary | null>(null);
  const [cabinets, setCabinets] = useState<WbCardsFilterTrackedCabinetLimits[]>([]);
  const [isLoadingSummary, setIsLoadingSummary] = useState(false);
  const [drafts, setDrafts] = useState<Map<string, ActiveSkuDraft>>(new Map());
  const handleRequestError = useRequestErrorToast();

  const applySummary = useCallback((next: WbCardsFilterTrackedSummary) => {
    setSummary(next);
    setCabinets(mapSummaryToCabinets(next));
  }, []);

  const loadSummary = useCallback(async () => {
    if (!enabled || !workspaceId) {
      setSummary(null);
      setCabinets([]);

      return;
    }

    setIsLoadingSummary(true);

    try {
      const next = await getWbCardsFilterTrackedSummary(workspaceId);

      applySummary(next);
    } catch {
      setSummary(null);
      setCabinets([]);
    } finally {
      setIsLoadingSummary(false);
    }
  }, [applySummary, enabled, workspaceId]);

  useEffect(() => {
    void loadSummary();
  }, [loadSummary]);

  const toggleActiveSkuRow = useCallback(
    (row: ActiveSkuToggleRow, nextIsActive: boolean) => {
      const key = getActiveSkuDraftKey(row.sid, row.nmId);

      setDrafts((prev) => {
        const next = new Map(prev);
        const existing = next.get(key);
        const originalIsActive = existing?.originalIsActive ?? Boolean(row.isActive);

        if (nextIsActive === originalIsActive) {
          next.delete(key);
        } else {
          next.set(key, {
            sid: row.sid,
            nmId: row.nmId,
            isActive: nextIsActive,
            originalIsActive,
          });
        }

        return next;
      });
      patchRow(row.nmId, { isActive: nextIsActive }, row.sid);
    },
    [patchRow],
  );

  const cancelActiveSkuChanges = useCallback(() => {
    drafts.forEach((draft) => {
      patchRow(draft.nmId, { isActive: draft.originalIsActive }, draft.sid);
    });
    setDrafts(new Map());
  }, [drafts, patchRow]);

  const persistActiveSkuItems = useCallback(
    async (items: WbCardsFilterTrackedItem[]): Promise<WbCardsFilterTrackedResponse | null> => {
      if (!workspaceId || items.length === 0) return null;

      try {
        return await updateWbCardsFilterTracked(workspaceId, { items });
      } catch (error) {
        handleRequestError(error, 'Не удалось сохранить активные SKU');
        throw error;
      }
    },
    [handleRequestError, workspaceId],
  );

  const applyActiveSkuResponse = useCallback(
    (response: WbCardsFilterTrackedResponse): Set<string> => {
      const resolvedKeys = new Set<string>();

      response.applied.forEach((item) => {
        resolvedKeys.add(getActiveSkuDraftKey(item.sid, item.nmId));
        patchRow(item.nmId, { isActive: item.isActive }, item.sid);
      });
      response.skipped.forEach((item) => {
        resolvedKeys.add(getActiveSkuDraftKey(item.sid, item.nmId));
      });

      applySummary(response.summary);

      return resolvedKeys;
    },
    [applySummary, patchRow],
  );

  const saveActiveSkuItems = useCallback(
    async (items: WbCardsFilterTrackedItem[]): Promise<ActiveSkuSaveResult | null> => {
      const response = await persistActiveSkuItems(items);

      if (!response) return null;

      const resolvedKeys = applyActiveSkuResponse(response);

      if (resolvedKeys.size > 0) {
        setDrafts((prev) => {
          const next = new Map(prev);

          resolvedKeys.forEach((key) => next.delete(key));

          return next;
        });
      }

      return mapResponseToSaveResult(response);
    },
    [applyActiveSkuResponse, persistActiveSkuItems],
  );

  const saveActiveSkuChanges = useCallback(async (): Promise<ActiveSkuSaveResult | null> => {
    const draftItems = Array.from(drafts.values());
    const response = await persistActiveSkuItems(
      draftItems.map(({ sid, nmId, isActive }) => ({ sid, nmId, isActive })),
    );

    if (!response) return null;

    const resolvedKeys = applyActiveSkuResponse(response);

    response.skipped.forEach((item) => {
      const draft = drafts.get(getActiveSkuDraftKey(item.sid, item.nmId));

      if (draft) {
        patchRow(item.nmId, { isActive: draft.originalIsActive }, item.sid);
      }
    });
    draftItems.forEach((draft) => {
      if (!resolvedKeys.has(getActiveSkuDraftKey(draft.sid, draft.nmId))) {
        patchRow(draft.nmId, { isActive: draft.originalIsActive }, draft.sid);
      }
    });

    setDrafts(new Map());

    return mapResponseToSaveResult(response);
  }, [applyActiveSkuResponse, drafts, patchRow, persistActiveSkuItems]);

  return {
    cabinets,
    summary,
    isLoadingSummary,
    dirtyCount: drafts.size,
    toggleActiveSkuRow,
    cancelActiveSkuChanges,
    saveActiveSkuChanges,
    saveActiveSkuItems,
  };
}
