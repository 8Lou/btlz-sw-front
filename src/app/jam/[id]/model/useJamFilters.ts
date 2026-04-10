import { useEffect, useState } from 'react';
import { getWbJamFilters } from '@/api/wb-jam.api';
import { type WbJamFiltersBodyDto, type WbJamFiltersResponseDto } from '@/api/model/wb-jam.types';
import { useJamPeriod } from '@/app/jam/[id]/model/useJamPeriod';

const EMPTY_FILTERS: WbJamFiltersBodyDto = {
  category: [],
  tag: [],
  nmId: [],
};

export function useJamFilters(workspaceId: number | null) {
  const [filtersResponse, setFiltersResponse] = useState<WbJamFiltersResponseDto | null>(null);

  useEffect(() => {
    if (!workspaceId) {
      setFiltersResponse(null);
      return;
    }

    let cancelled = false;

    getWbJamFilters(workspaceId, { filters: EMPTY_FILTERS })
      .then((response) => {
        if (cancelled) return;
        setFiltersResponse(response);
      })
      .catch((e) => {
        if (cancelled) return;
        console.error(e);
        setFiltersResponse(null);
      });

    return () => {
      cancelled = true;
    };
  }, [workspaceId]);

  const period = useJamPeriod(workspaceId, filtersResponse?.range ?? null);

  return period;
}
