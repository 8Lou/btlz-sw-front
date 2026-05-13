import { useMemo } from 'react';
import type { VisibilityState } from '@tanstack/react-table';
import {
  getColumnVisibilityFromExpandedSections,
  type SectionConfig,
} from '@/shared/ui/section-bar-table';
import { hasMonthPlanningWeek5, MONTHLY_PLANNING_WEEK5_COLUMN_IDS } from '../lib/week-days';
import { PLAN_SALES_OUTER_COLLAPSE_COLUMN_IDS, PLAN_SALES_OUTER_SECTION_ID } from '../blocks';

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
    let withWeek5 = base;

    if (!showPlanningWeek5) {
      const hideWeek5 = Object.fromEntries(
        MONTHLY_PLANNING_WEEK5_COLUMN_IDS.map((id) => [id, false]),
      );

      withWeek5 = { ...base, ...hideWeek5 };
    }

    // Внешняя секция «План продаж»: при свёрнутом баре дополнительно
    // скрываем всю цепочку плановых блоков вплоть до «План ДРР» включительно.
    const isOuterCollapsed = (expandedSections[PLAN_SALES_OUTER_SECTION_ID] ?? true) === false;

    if (isOuterCollapsed) {
      const hideOuter = Object.fromEntries(
        PLAN_SALES_OUTER_COLLAPSE_COLUMN_IDS.map((id) => [id, false]),
      );

      return { ...withWeek5, ...hideOuter };
    }

    return withWeek5;
  }, [sectionConfigs, expandedSections, columnVisibility, showPlanningWeek5]);

  return { columnVisibilityWithSections };
}
