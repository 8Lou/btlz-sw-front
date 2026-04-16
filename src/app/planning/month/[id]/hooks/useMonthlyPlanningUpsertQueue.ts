import type { QueryClient } from '@tanstack/react-query';
import { useCallback, useRef } from 'react';
import { upsertMonthlyPlanning, USE_MONTHLY_PLANNING_MOCK } from '@/api';
import { monthlyPlanningQueryKeys } from '../model/useMonthlyPlanningQuery';
import type { MonthlyPlanningUpsertItem } from '../model/types';

type UpsertItem = Omit<MonthlyPlanningUpsertItem, 'date'>;

export interface UseMonthlyPlanningUpsertQueueParams {
  workspaceId?: number;
  month: number;
  year: number;
  queryClient: QueryClient;
}

/** Сериализует upsert-запросы и инвалидирует кэш react-query, когда очередь опустела. */
export function useMonthlyPlanningUpsertQueue({
  workspaceId,
  month,
  year,
  queryClient,
}: UseMonthlyPlanningUpsertQueueParams) {
  const upsertQueueRef = useRef<Promise<void>>(Promise.resolve());
  const pendingUpsertCountRef = useRef(0);

  return useCallback(
    (items: UpsertItem[]) => {
      if (!workspaceId || items.length === 0) return Promise.resolve();

      pendingUpsertCountRef.current += 1;

      let taskResolve: () => void;
      let taskReject: (e: unknown) => void;
      const taskPromise = new Promise<void>((res, rej) => {
        taskResolve = res;
        taskReject = rej;
      });

      upsertQueueRef.current = upsertQueueRef.current.then(async () => {
        try {
          await upsertMonthlyPlanning(workspaceId, month, items, year);
        } catch (error) {
          taskReject(error);
          throw error;
        } finally {
          pendingUpsertCountRef.current -= 1;
          if (pendingUpsertCountRef.current === 0 && !USE_MONTHLY_PLANNING_MOCK) {
            await queryClient.invalidateQueries({ queryKey: monthlyPlanningQueryKeys.all });
          }
        }
        taskResolve();
      });

      return taskPromise;
    },
    [workspaceId, month, year, queryClient],
  );
}
