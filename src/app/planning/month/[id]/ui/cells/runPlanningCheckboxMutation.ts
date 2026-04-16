import type { MonthlyPlanningRow } from '@/app/planning/month/[id]/model/MonthlyPlanningRow';
import type { MonthlyPlanningUpsertItem } from '@/app/planning/month/[id]/model/types';

export type PlanningCheckboxField = 'fromSeasonPlan' | 'isPlanCompleted' | 'isAgreed';

interface Params {
  enqueuePlanningMutation: (fn: () => Promise<void>) => Promise<void>;
  updateRowData: (nmId: number, updates: Partial<MonthlyPlanningRow>) => void;
  onUpsertAndRefetch: (items: Omit<MonthlyPlanningUpsertItem, 'date'>[]) => Promise<void>;
  onSaveError: () => void;
  nmId: number;
  field: PlanningCheckboxField;
  newChecked: boolean;
  previousChecked: boolean;
}

export async function runPlanningCheckboxMutation({
  enqueuePlanningMutation,
  updateRowData,
  onUpsertAndRefetch,
  onSaveError,
  nmId,
  field,
  newChecked,
  previousChecked,
}: Params) {
  const upsertPayload: Omit<MonthlyPlanningUpsertItem, 'date'> = {
    nmId,
    [field]: newChecked,
  };

  await enqueuePlanningMutation(async () => {
    updateRowData(nmId, { [field]: newChecked });
    try {
      await onUpsertAndRefetch([upsertPayload]);
    } catch (err) {
      updateRowData(nmId, { [field]: previousChecked });
      onSaveError();
      throw err;
    }
  });
}
