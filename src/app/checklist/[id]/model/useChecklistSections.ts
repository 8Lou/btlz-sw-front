import { useMemo } from 'react';
import type { ColumnDef, VisibilityState } from '@tanstack/react-table';
import { getColumnVisibilityFromExpandedSections } from '@/shared/ui/section-bar-table';
import { composeColumnsWithSectionBars } from '@/app/checklist/[id]/blocks';
import type { ChecklistTableBlock } from '@/app/checklist/[id]/blocks';
import type { SectionConfig } from '@/shared/ui/section-bar-table';
import type { ChecklistRow } from '@/app/checklist/[id]/model/ChecklistRow';
import { useExpandedSections } from './useExpandedSections';

interface UseChecklistSectionsResult {
  expandedSections: Record<string, boolean>;
  setExpandedSections: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  columns: ColumnDef<ChecklistRow>[];
  columnVisibility: VisibilityState;
}

export function useChecklistSections(
  tableBlocks: ChecklistTableBlock<ChecklistRow>[],
  sectionConfigs: SectionConfig[],
): UseChecklistSectionsResult {
  const [expandedSections, setExpandedSections] = useExpandedSections(sectionConfigs);

  const columns = useMemo(
    () =>
      composeColumnsWithSectionBars(tableBlocks, {
        expandedSections,
        onExpandedSectionsChange: setExpandedSections,
      }),
    [expandedSections, setExpandedSections, tableBlocks],
  );

  const columnVisibility = useMemo<VisibilityState>(
    () => getColumnVisibilityFromExpandedSections(sectionConfigs, expandedSections),
    [sectionConfigs, expandedSections],
  );

  return { expandedSections, setExpandedSections, columns, columnVisibility };
}
