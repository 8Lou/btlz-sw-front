'use client';

import {
  UnitStatusType,
  type UnitStatus,
} from '@/features/unit/expense-accounting/socket-processing/types';
import { MS_PER_MINUTE } from '@/shared/consts/timeConstants';
import { useCallback, useEffect, useRef, useState } from 'react';

const DEFAULT_TTL_MS = 3 * MS_PER_MINUTE;

const RECALC_ACTIVE_STATUSES: UnitStatusType[] = [
  UnitStatusType.QUEUE,
  UnitStatusType.PROCESSING,
  UnitStatusType.COMPLETED,
  UnitStatusType.DONE,
  UnitStatusType.SKIPPED,
  UnitStatusType.FAILED,
];

interface PendingEntry {
  marker: string;
  hasSeenRecalcStart: boolean;
  registeredAt: number;
}

interface RowLike {
  nmId: number;
}

interface UsePendingImportRefreshOptions {
  statuses: Record<string, UnitStatus>;
  workspaceId: number;
  refetchRow: (nmId: number) => void | Promise<void>;
  ttlMs?: number;
}

export function usePendingImportRefresh({
  statuses,
  workspaceId,
  refetchRow,
  ttlMs = DEFAULT_TTL_MS,
}: UsePendingImportRefreshOptions) {
  const [pending, setPending] = useState<Record<string, PendingEntry>>({});
  const statusesRef = useRef(statuses);
  statusesRef.current = statuses;

  const registerImportedRows = useCallback(
    (rows: RowLike[]) => {
      if (!workspaceId) return;

      setPending((prev) => {
        const next = { ...prev };
        const now = Date.now();

        rows.forEach((row) => {
          if (row.nmId === undefined || row.nmId === null) return;
          const nmIdStr = String(row.nmId);
          const currentStatus = statusesRef.current[`${workspaceId}-${nmIdStr}`];
          next[nmIdStr] = {
            marker: `${currentStatus?.calcId ?? ''}|${currentStatus?.date ?? ''}`,
            hasSeenRecalcStart: false,
            registeredAt: now,
          };
        });

        return next;
      });
    },
    [workspaceId],
  );

  useEffect(() => {
    const trackedIds = Object.keys(pending);
    if (trackedIds.length === 0) return;

    const now = Date.now();
    const nextState = { ...pending };
    const rowsToRefetch: number[] = [];
    let hasChanges = false;

    trackedIds.forEach((nmIdStr) => {
      const tracked = pending[nmIdStr];

      if (now - tracked.registeredAt >= ttlMs) {
        delete nextState[nmIdStr];
        hasChanges = true;
        return;
      }

      const currentStatus = statuses[`${workspaceId}-${nmIdStr}`];
      const currentMarker = `${currentStatus?.calcId ?? ''}|${currentStatus?.date ?? ''}`;
      const startedRecalc =
        tracked.hasSeenRecalcStart ||
        currentMarker !== tracked.marker ||
        (currentStatus?.status !== undefined &&
          RECALC_ACTIVE_STATUSES.includes(currentStatus.status));

      if (startedRecalc && !tracked.hasSeenRecalcStart) {
        nextState[nmIdStr] = { ...tracked, hasSeenRecalcStart: true };
        hasChanges = true;
      }

      if (!startedRecalc) return;

      if (
        currentStatus?.status === UnitStatusType.DONE ||
        currentStatus?.status === UnitStatusType.SKIPPED
      ) {
        if (currentStatus.status === UnitStatusType.DONE) {
          rowsToRefetch.push(Number(nmIdStr));
        }
        delete nextState[nmIdStr];
        hasChanges = true;
        return;
      }

      if (currentStatus?.status === UnitStatusType.FAILED) {
        delete nextState[nmIdStr];
        hasChanges = true;
      }
    });

    if (hasChanges) {
      setPending(nextState);
    }

    if (rowsToRefetch.length > 0) {
      void Promise.all(rowsToRefetch.map((nmId) => refetchRow(nmId)));
    }
  }, [pending, statuses, workspaceId, refetchRow, ttlMs]);

  useEffect(() => {
    const entries = Object.values(pending);
    if (entries.length === 0) return;

    const now = Date.now();
    const nextExpiry = Math.min(...entries.map((e) => e.registeredAt + ttlMs));
    const delay = Math.max(0, nextExpiry - now);

    const timerId = setTimeout(() => {
      setPending((prev) => {
        const next: Record<string, PendingEntry> = {};
        const t = Date.now();
        let removed = false;
        for (const [k, v] of Object.entries(prev)) {
          if (t - v.registeredAt < ttlMs) {
            next[k] = v;
          } else {
            removed = true;
          }
        }
        return removed ? next : prev;
      });
    }, delay);

    return () => clearTimeout(timerId);
  }, [pending, ttlMs]);

  return { registerImportedRows };
}
