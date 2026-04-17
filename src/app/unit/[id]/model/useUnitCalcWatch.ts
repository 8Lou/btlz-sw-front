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

  return {
    calcErrors: calcSignalErrors,
    isCalcErrorsOpen,
    setIsCalcErrorsOpen,
  };
}
