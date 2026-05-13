'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import type { ChecklistDay } from '@/app/checklist/[id]/model/checklist.types';
import { useChecklistStore } from '@/app/checklist/[id]/model/checklistStore';
import {
  EMPTY_SEARCH_CLUSTER,
  getOrderedSearchClusterOptions,
  loadSearchPositionsClusters,
  resolveSearchPositionsTriple,
  saveSearchPositionsClusters,
} from '@/app/checklist/[id]/model/searchClustersSelection';

const emptyTriple: [string, string, string] = [
  EMPTY_SEARCH_CLUSTER,
  EMPTY_SEARCH_CLUSTER,
  EMPTY_SEARCH_CLUSTER,
];

export function useSearchPositionsSelectionSync(
  workspaceId: number | undefined,
  selectedNmId: number | undefined,
  responseNmId: number | undefined,
  days: ChecklistDay[] | undefined,
): void {
  const setAll = useChecklistStore((s) => s.setSearchPositionsGroupVariantsAll);
  const lastAppliedRef = useRef<{
    workspaceId?: number;
    nmId?: number;
    daysSignature?: string;
  }>({});
  const prevWorkspaceNmRef = useRef<string>('');

  useLayoutEffect(() => {
    const key = workspaceId != null && selectedNmId != null ? `${workspaceId}:${selectedNmId}` : '';
    const prev = prevWorkspaceNmRef.current;

    if (prev && key && prev !== key) {
      setAll(emptyTriple);
      lastAppliedRef.current = {};
    }

    prevWorkspaceNmRef.current = key;
  }, [workspaceId, selectedNmId, setAll]);

  useEffect(() => {
    if (!workspaceId || !selectedNmId) return;

    if (responseNmId !== undefined && responseNmId !== selectedNmId) return;

    const options = getOrderedSearchClusterOptions(days ?? []);

    if (!options.length) return;

    const daysSignature = (days ?? [])
      .map((d) => d.searchClusters?.map((c) => c.searchCluster).join('\u0001') ?? '')
      .join('\u0002');

    const { workspaceId: w, nmId: n, daysSignature: prevSig } = lastAppliedRef.current;
    const sameProduct = w === workspaceId && n === selectedNmId;
    const sameDaysData = sameProduct && prevSig === daysSignature;

    if (sameDaysData) return;

    const saved = loadSearchPositionsClusters(workspaceId, selectedNmId);
    const triple = resolveSearchPositionsTriple(options, saved);

    setAll(triple);

    if (JSON.stringify(saved) !== JSON.stringify(triple)) {
      saveSearchPositionsClusters(workspaceId, selectedNmId, triple);
    }

    lastAppliedRef.current = { workspaceId, nmId: selectedNmId, daysSignature };
  }, [workspaceId, selectedNmId, responseNmId, days, setAll]);
}
