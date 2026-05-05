import type { MonthlyPlanningRow } from '@/app/planning/month/[id]/model/MonthlyPlanningRow';
import type { WeekTuple } from './weekPercents';

export const WEEK_PERCENT_TOOLTIP =
  'Доля недели от плана месяца. При изменении % одной недели остальные перераспределяются пропорционально — сумма всегда равна 100%. Правка % в шапке применяется ко всем строкам, выведенным в таблице.';

export const WEEK_PERCENT_FIELDS = [
  'planMonthW1',
  'planMonthW2',
  'planMonthW3',
  'planMonthW4',
  'planMonthW5',
] as const satisfies ReadonlyArray<keyof MonthlyPlanningRow>;

export function buildWeekSumsPatch(sums: WeekTuple<number>): Partial<MonthlyPlanningRow> {
  return {
    planMonthW1: sums[0],
    planMonthW2: sums[1],
    planMonthW3: sums[2],
    planMonthW4: sums[3],
    planMonthW5: sums[4],
  };
}

export function readRowWeekSums(
  patch: Partial<MonthlyPlanningRow> | undefined,
  row: MonthlyPlanningRow,
): WeekTuple<number | null> {
  return [
    (patch?.planMonthW1 ?? row.planMonthW1) as number | null,
    (patch?.planMonthW2 ?? row.planMonthW2) as number | null,
    (patch?.planMonthW3 ?? row.planMonthW3) as number | null,
    (patch?.planMonthW4 ?? row.planMonthW4) as number | null,
    (patch?.planMonthW5 ?? row.planMonthW5) as number | null,
  ];
}
