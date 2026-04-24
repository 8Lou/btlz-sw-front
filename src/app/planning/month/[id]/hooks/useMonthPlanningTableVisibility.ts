import { useMemo } from 'react';
import type { VisibilityState } from '@tanstack/react-table';
import {
  getColumnVisibilityFromExpandedSections,
  type SectionConfig,
} from '@/shared/ui/section-bar-table';
import { hasMonthPlanningWeek5, MONTHLY_PLANNING_WEEK5_COLUMN_IDS } from '../lib/week-days';

export interface Params {
  year: number;
  month: number;
  sectionConfigs: SectionConfig[];
  expandedSections: Record<string, boolean>;
  columnVisibility: VisibilityState;
}

export function useMonthPlanningTableVisibility({
  year,
  month,
  sectionConfigs,
  expandedSections,
  columnVisibility,
}: Params) {
  const showPlanningWeek5 = useMemo(() => hasMonthPlanningWeek5(year, month), [year, month]);

  const columnVisibilityWithSections = useMemo(() => {
    const base = getColumnVisibilityFromExpandedSections(
      sectionConfigs,
      expandedSections,
      columnVisibility,
    );
    if (showPlanningWeek5) return base;
    const hideWeek5 = Object.fromEntries(
      MONTHLY_PLANNING_WEEK5_COLUMN_IDS.map((id) => [id, false]),
    );
    return { ...base, ...hideWeek5 };
  }, [sectionConfigs, expandedSections, columnVisibility, showPlanningWeek5]);

  return { columnVisibilityWithSections };
}
