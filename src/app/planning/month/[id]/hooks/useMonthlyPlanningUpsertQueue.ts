import type { InfiniteData, QueryClient, QueryKey } from '@tanstack/react-query';
import { useCallback, useEffect, useRef } from 'react';
import {
  type MonthlyPlanningUpsertContext,
  type WeekPercentPatch,
  upsertMonthlyPlanning,
  USE_MONTHLY_PLANNING_MOCK,
} from '@/api';
import { MS_PER_SECOND } from '@/shared/consts/timeConstants';
import type { MonthlyPlanningRow } from '../model/MonthlyPlanningRow';
import type { MonthlyPlanningResponse, MonthlyPlanningUpsertItem } from '../model/types';
import { monthlyPlanningQueryKeys } from '../model/useMonthlyPlanningQuery';

type UpsertItem = Omit<MonthlyPlanningUpsertItem, 'date'>;
export type MonthlyPlanningRecomputeContext = Pick<
  MonthlyPlanningUpsertContext,
  'planType' | 'drrType' | 'isDetailedByWeeks'
>;

const DEBOUNCE_MS = MS_PER_SECOND;

export interface UseMonthlyPlanningUpsertQueueParams {
  workspaceId?: number;
  month: number;
  year: number;
  queryClient: QueryClient;
  getListQueryKey?: () => QueryKey | undefined;
  getRecomputeContext?: () => MonthlyPlanningRecomputeContext;
}

function mergeUpsertedRows(
  prev: MonthlyPlanningResponse | undefined,
  rows: MonthlyPlanningRow[],
  totals: MonthlyPlanningResponse['totals'] | undefined,
): MonthlyPlanningResponse | undefined {
  if (!prev?.data) return prev && totals ? { ...prev, totals } : prev;

  const byNmId = new Map(rows.map((row) => [row.nmId, row]));

  if (byNmId.size === 0) return totals ? { ...prev, totals } : prev;

  let changed = false;
  const merged = prev.data.map((row) => {
    const update = byNmId.get(row.nmId);

    if (!update) return row;

    changed = true;

    return {
      ...update,
      abcCategory: update.abcCategory ?? row.abcCategory,
      forecastSalesTrend: update.forecastSalesTrend ?? row.forecastSalesTrend,
      forecastExternalSales: update.forecastExternalSales ?? row.forecastExternalSales,
    };
  });

  if (!changed && !totals) return prev;

  return { ...prev, data: changed ? merged : prev.data, ...(totals ? { totals } : {}) };
}

function mergeUpsertedRowsIntoInfiniteData(
  prev: InfiniteData<MonthlyPlanningResponse> | undefined,
  rows: MonthlyPlanningRow[],
  totals: MonthlyPlanningResponse['totals'] | undefined,
): InfiniteData<MonthlyPlanningResponse> | undefined {
  if (!prev) return prev;

  return {
    ...prev,
    pages: prev.pages.map((page) => mergeUpsertedRows(page, rows, totals) ?? page),
  };
}

function omitWeekPercentPatch(item: UpsertItem): Omit<UpsertItem, 'weekPercentPatch'> {
  const { weekPercentPatch: _, ...rest } = item;

  return rest;
}

function mergeWeekPercentPatches(
  patches: WeekPercentPatch[],
  incoming?: WeekPercentPatch,
): WeekPercentPatch[] {
  if (!incoming) return patches;

  const next = [...patches];
  const idx = next.findIndex((patch) => patch.week === incoming.week);

  if (idx >= 0) {
    next[idx] = incoming;
  } else {
    next.push(incoming);
  }

  return next;
}

function weekPatchesToUpsertItems(
  nmId: number,
  scalarPatch: Omit<UpsertItem, 'weekPercentPatch' | 'nmId'>,
  weekPatches: WeekPercentPatch[],
): UpsertItem[] {
  if (weekPatches.length === 0) {
    return Object.keys(scalarPatch).length > 0 ? [{ nmId, ...scalarPatch }] : [];
  }

  return weekPatches.map((weekPercentPatch, index) =>
    index === 0 ? { nmId, ...scalarPatch, weekPercentPatch } : { nmId, weekPercentPatch },
  );
}

function coalesceNmIdGroup(group: UpsertItem[]): UpsertItem[] {
  let scalarPatch: Omit<UpsertItem, 'weekPercentPatch' | 'nmId'> = {};
  let weekPatches: WeekPercentPatch[] = [];

  for (const item of group) {
    scalarPatch = { ...scalarPatch, ...omitWeekPercentPatch(item) };
    weekPatches = mergeWeekPercentPatches(weekPatches, item.weekPercentPatch);
  }

  return weekPatchesToUpsertItems(group[0].nmId, scalarPatch, weekPatches);
}

/**
 * Схлопывает массив upsert-патчей по nmId: скалярные поля — последний ввод побеждает.
 * Для `weekPercentPatch` с разными `week` в одном flush сохраняются отдельные items.
 */
export function coalesceUpsertItems(items: UpsertItem[]): UpsertItem[] {
  const groups = new Map<number, UpsertItem[]>();

  for (const item of items) {
    const group = groups.get(item.nmId) ?? [];

    group.push(item);
    groups.set(item.nmId, group);
  }

  return Array.from(groups.values()).flatMap(coalesceNmIdGroup);
}

interface PendingFlush {
  items: UpsertItem[];
  resolvers: Array<() => void>;
  rejectors: Array<(e: unknown) => void>;
}

export function useMonthlyPlanningUpsertQueue({
  workspaceId,
  month,
  year,
  queryClient,
  getListQueryKey,
  getRecomputeContext,
}: UseMonthlyPlanningUpsertQueueParams) {
  const upsertChainRef = useRef<Promise<void>>(Promise.resolve());
  const pendingRef = useRef<PendingFlush | null>(null);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inflightCountRef = useRef(0);
  const needsMarkStaleRef = useRef(false);

  const sendFlush = useCallback(
    (flush: PendingFlush) => {
      const items = coalesceUpsertItems(flush.items);

      if (items.length === 0) {
        flush.resolvers.forEach((res) => res());

        return;
      }

      inflightCountRef.current += 1;

      upsertChainRef.current = upsertChainRef.current.then(async () => {
        try {
          const context = getRecomputeContext?.() ?? {};
          const response = await upsertMonthlyPlanning(workspaceId!, month, items, year, {
            returnRows: !USE_MONTHLY_PLANNING_MOCK,
            planType: context.planType,
            drrType: context.drrType,
            isDetailedByWeeks: context.isDetailedByWeeks,
          });

          if (!USE_MONTHLY_PLANNING_MOCK) {
            const listKey = getListQueryKey?.();
            const rows = response.rows;
            const totals = response.totals;

            const canPatchCache = !!listKey && ((rows && rows.length > 0) || totals);

            if (canPatchCache) {
              queryClient.setQueryData<InfiniteData<MonthlyPlanningResponse>>(listKey, (prev) =>
                mergeUpsertedRowsIntoInfiniteData(prev, rows ?? [], totals),
              );
            }

            if (!listKey || !rows || rows.length === 0) {
              needsMarkStaleRef.current = true;
            }
          }

          flush.resolvers.forEach((res) => res());
        } catch (error) {
          flush.rejectors.forEach((rej) => rej(error));
        } finally {
          inflightCountRef.current -= 1;

          if (
            inflightCountRef.current === 0 &&
            !USE_MONTHLY_PLANNING_MOCK &&
            needsMarkStaleRef.current
          ) {
            needsMarkStaleRef.current = false;
            await queryClient.invalidateQueries({
              queryKey: monthlyPlanningQueryKeys.all,
              refetchType: 'none',
            });
          }
        }
      });
    },
    [workspaceId, month, year, queryClient, getListQueryKey, getRecomputeContext],
  );

  const flushNow = useCallback(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }

    const pending = pendingRef.current;

    if (!pending) return;

    pendingRef.current = null;
    sendFlush(pending);
  }, [sendFlush]);

  useEffect(() => () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);

      // Размонтирование с висящим буфером: дофлушим, чтобы данные не пропали
      flushNow();
    }, [flushNow]);

  return useCallback(
    (items: UpsertItem[]) => {
      if (!workspaceId || items.length === 0) return Promise.resolve();

      const promise = new Promise<void>((resolve, reject) => {
        if (!pendingRef.current) {
          pendingRef.current = { items: [], resolvers: [], rejectors: [] };
        }

        pendingRef.current.items.push(...items);
        pendingRef.current.resolvers.push(resolve);
        pendingRef.current.rejectors.push(reject);
      });

      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);

      debounceTimerRef.current = setTimeout(() => {
        debounceTimerRef.current = null;
        const pending = pendingRef.current;

        if (!pending) return;

        pendingRef.current = null;
        sendFlush(pending);
      }, DEBOUNCE_MS);

      return promise;
    },
    [workspaceId, sendFlush],
  );
}
