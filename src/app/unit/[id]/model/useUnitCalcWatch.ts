'use client';

import {
  UnitStatusType,
  type UnitCalcError,
  type UnitStatus,
} from '@/features/unit/expense-accounting/socket-processing/types';
import { useEffect, useRef, useState } from 'react';

interface UseUnitCalcWatchOptions {
  statuses: Record<string, UnitStatus>;
  calcSignalErrors: UnitCalcError[];
  patchRow: (nmId: string | number, patch: Record<string, unknown>) => void;
}

export function useUnitCalcWatch({
  statuses,
  calcSignalErrors,
  patchRow,
}: UseUnitCalcWatchOptions) {
  const doneKeysSeenRef = useRef<Set<string>>(new Set());
  const seenErrorCalcIdsRef = useRef<Set<string>>(new Set());
  const [calcErrors, setCalcErrors] = useState<UnitCalcError[]>([]);
  const [isCalcErrorsOpen, setIsCalcErrorsOpen] = useState(false);

  useEffect(() => {
    Object.entries(statuses).forEach(([key, s]) => {
      if (s.status === UnitStatusType.DONE && s.unitData && !doneKeysSeenRef.current.has(key)) {
        const nmId = key.split('-')[1];
        if (nmId) {
          patchRow(nmId, s.unitData);
        }
        doneKeysSeenRef.current.add(key);
      }
    });
  }, [statuses, patchRow]);

  useEffect(() => {
    if (calcSignalErrors.length === 0) return;
    const withErrorStatus = Object.values(statuses).filter(
      (s) =>
        (s.status === UnitStatusType.SKIPPED || s.status === UnitStatusType.FAILED) &&
        s.errors?.length,
    );
    if (withErrorStatus.length === 0) return;

    const newErrorStatuses = withErrorStatus.filter(
      (s) => s.calcId && !seenErrorCalcIdsRef.current.has(s.calcId),
    );
    if (newErrorStatuses.length === 0) return;

    newErrorStatuses.forEach((s) => {
      if (s.calcId) seenErrorCalcIdsRef.current.add(s.calcId);
    });

    setCalcErrors(calcSignalErrors);
  }, [calcSignalErrors, statuses]);

  return {
    calcErrors,
    isCalcErrorsOpen,
    setIsCalcErrorsOpen,
  };
}
