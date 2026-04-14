import { useEffect, useState } from 'react';
import { getWbJamFilters } from '@/api/wb-jam.api';
import { type WbJamFiltersBodyDto, type WbJamFiltersResponseDto } from '@/api/model/wb-jam.types';
import { useJamPeriod } from '@/app/jam/[id]/model/useJamPeriod';
import { useJamProductSelectorStore } from '@/app/jam/[id]/model/jamProductSelectorStore';
import { formatLocalDate } from '@/shared/utils/dateUtils';

const EMPTY_FILTERS: WbJamFiltersBodyDto = {
  category: [],
  tag: [],
  nmId: [],
};

export function useJamFilters(workspaceId: number | null) {
  const [filtersResponse, setFiltersResponse] = useState<WbJamFiltersResponseDto | null>(null);
  const selectedNmId = useJamProductSelectorStore((state) => state.selectedNmId);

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
  const dateFrom = period.selectedFromDate ? formatLocalDate(period.selectedFromDate) : null;
  const dateTo = period.selectedToDate ? formatLocalDate(period.selectedToDate) : null;
  const selectedNmIdNumber = selectedNmId ? Number(selectedNmId) : null;

  return {
    ...period,
    dateFrom,
    dateTo,
    selectedNmIdNumber,
  };
}
