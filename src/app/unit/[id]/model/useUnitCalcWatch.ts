'use client';

import {
  UnitStatusType,
  type UnitCalcError,
  type UnitStatus,
} from '@/features/unit/expense-accounting/socket-processing/types';
import { useEffect, useRef, useState } from 'react';
import { useRefetchRow } from './useRefetchRow';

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
  const [isCalcErrorsOpen, setIsCalcErrorsOpen] = useState(false);
  const refetchRow = useRefetchRow(patchRow);

  useEffect(() => {
    Object.entries(statuses).forEach(([key, s]) => {
      if (![UnitStatusType.DONE, UnitStatusType.SKIPPED].includes(s.status)) {
        doneKeysSeenRef.current.delete(key);

        return;
      }

      if (s.status === UnitStatusType.DONE && !doneKeysSeenRef.current.has(key)) {
        const nmId = key.split('-')[1];

        if (nmId) {
          refetchRow(nmId);
        }

        doneKeysSeenRef.current.add(key);
      }
    });
  }, [statuses, refetchRow]);

  return {
    calcErrors: calcSignalErrors,
    isCalcErrorsOpen,
    setIsCalcErrorsOpen,
  };
}
