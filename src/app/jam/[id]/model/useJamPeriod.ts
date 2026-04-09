import { useEffect, useMemo, useState } from 'react';
import { getWbJamFilters } from '@/api/wb-jam.api';
import { type WbJamFiltersBodyDto, type WbJamRangeDto } from '@/api/model/wb-jam.types';
import { formatLocalDate, parseLocalDate } from '@/shared/utils/dateUtils';
import {
  clampDateToRange,
  resolvePresetRange,
  type JamPreset,
} from '@/app/jam/[id]/model/datePresets';

const EMPTY_FILTERS: WbJamFiltersBodyDto = {
  category: [],
  tag: [],
  nmId: [],
};

const PERIOD_STORAGE_KEY = 'jam:period';

function getPeriodStorageKey(workspaceId: number): string {
  return `${PERIOD_STORAGE_KEY}:${workspaceId}`;
}

function parseIsoDate(value: string | null | undefined): Date | null {
  return value ? parseLocalDate(value) : null;
}

export function useJamPeriod(workspaceId: number | null) {
  const [range, setRange] = useState<WbJamRangeDto | null>(null);
  const [dateFrom, setDateFrom] = useState<string | null>(null);
  const [dateTo, setDateTo] = useState<string | null>(null);

  const minDate = useMemo(() => parseIsoDate(range?.firstDate), [range?.firstDate]);
  const maxDate = useMemo(() => parseIsoDate(range?.lastDate), [range?.lastDate]);

  useEffect(() => {
    if (!workspaceId) return;

    let cancelled = false;

    getWbJamFilters(workspaceId, { filters: EMPTY_FILTERS })
      .then((response) => {
        if (cancelled) return;
        setRange(response.range);
      })
      .catch((e) => {
        if (cancelled) return;
        console.error(e);
        setRange(null);
      });

    return () => {
      cancelled = true;
    };
  }, [workspaceId]);

  useEffect(() => {
    if (!workspaceId || !range || !minDate || !maxDate) return;

    const storageKey = getPeriodStorageKey(workspaceId);
    let nextFrom: Date | null = null;
    let nextTo: Date | null = null;

    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as { dateFrom?: string; dateTo?: string };
        const parsedFrom = parseIsoDate(parsed.dateFrom);
        const parsedTo = parseIsoDate(parsed.dateTo);
        if (parsedFrom && parsedTo) {
          nextFrom = clampDateToRange(parsedFrom, minDate, maxDate);
          nextTo = clampDateToRange(parsedTo, minDate, maxDate);
        }
      }
    } catch (e) {
      console.warn(e);
    }

    if (!nextFrom || !nextTo) {
      const defaultRange = resolvePresetRange('week', minDate, maxDate);
      nextFrom = defaultRange.from;
      nextTo = defaultRange.to;
    }

    if (nextFrom > nextTo) {
      nextFrom = new Date(nextTo);
    }

    const fromIso = formatLocalDate(nextFrom);
    const toIso = formatLocalDate(nextTo);
    setDateFrom(fromIso);
    setDateTo(toIso);
  }, [workspaceId, range, minDate, maxDate]);

  useEffect(() => {
    if (!workspaceId || !dateFrom || !dateTo) return;
    try {
      localStorage.setItem(getPeriodStorageKey(workspaceId), JSON.stringify({ dateFrom, dateTo }));
    } catch (e) {
      console.warn(e);
    }
  }, [workspaceId, dateFrom, dateTo]);

  const handleDateFromChange = (date: Date | null) => {
    if (!maxDate || !minDate) return;
    if (!date) {
      setDateFrom(null);
      return;
    }

    const clamped = clampDateToRange(date, minDate, maxDate);
    setDateFrom(formatLocalDate(clamped));
    if (dateTo) {
      const currentTo = parseIsoDate(dateTo);
      if (currentTo && clamped > currentTo) {
        setDateTo(formatLocalDate(clamped));
      }
    }
  };

  const handleDateToChange = (date: Date | null) => {
    if (!maxDate || !minDate) return;
    if (!date) {
      setDateTo(null);
      return;
    }

    const clamped = clampDateToRange(date, minDate, maxDate);
    setDateTo(formatLocalDate(clamped));
    if (dateFrom) {
      const currentFrom = parseIsoDate(dateFrom);
      if (currentFrom && clamped < currentFrom) {
        setDateFrom(formatLocalDate(clamped));
      }
    }
  };

  const handlePresetChange = (nextPreset: JamPreset) => {
    if (!minDate || !maxDate) return;
    const nextRange = resolvePresetRange(nextPreset, minDate, maxDate);
    setDateFrom(formatLocalDate(nextRange.from));
    setDateTo(formatLocalDate(nextRange.to));
  };

  const selectedFromDate = useMemo(() => parseIsoDate(dateFrom), [dateFrom]);
  const selectedToDate = useMemo(() => parseIsoDate(dateTo), [dateTo]);

  return {
    selectedFromDate,
    selectedToDate,
    minDate: minDate ?? undefined,
    maxDate: maxDate ?? undefined,
    handleDateFromChange,
    handleDateToChange,
    handlePresetChange,
  };
}
