import { useEffect, useMemo, useState } from 'react';
import { applyManualOverrides, loadActionPlan } from './loadActionPlan';
import type { ActionPlanResponse, ActionPlanRow, ManualOverride } from './action-plan.types';
import { useStatusOverride } from './useStatusOverride';

type RequestStatus = 'idle' | 'loading' | 'success' | 'error';

export function useActionPlan(
  workspaceId: number | null,
  manualOverridesByNm: Record<number, ManualOverride>,
) {
  const [base, setBase] = useState<ActionPlanResponse | null>(null);
  const [requestStatus, setRequestStatus] = useState<RequestStatus>('idle');
  const { overrides: statusOverrides, statusSince, setStatus } = useStatusOverride(workspaceId);

  useEffect(() => {
    if (workspaceId == null) {
      // Сброс при смене на невалидный workspace, чтобы не показывать строки прошлого.
      setBase(null);
      setRequestStatus('idle');

      return;
    }

    let cancelled = false;

    setRequestStatus('loading');
    loadActionPlan(workspaceId)
      .then((response) => {
        if (cancelled) return;

        setBase(response);
        setRequestStatus('success');
      })
      .catch(() => {
        if (cancelled) return;

        setRequestStatus('error');
      });

    return () => {
      cancelled = true;
    };
  }, [workspaceId]);

  const transformed = useMemo(() => {
    if (!base) return null;

    return applyManualOverrides(base.rows, manualOverridesByNm);
  }, [base, manualOverridesByNm]);

  const rows = useMemo<ActionPlanRow[]>(() => {
    const source = transformed?.rows ?? [];

    return source.map((row) => {
      const override = statusOverrides[row.id];

      return override ? { ...row, status: override } : row;
    });
  }, [transformed, statusOverrides]);

  return { rows, requestStatus, setStatus, statusSince };
}
