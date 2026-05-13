import { useMemo } from 'react';
import type { SectionConfig } from '@/shared/ui/section-bar-table';
import { useChecklistSectionsStore } from './checklistSectionsStore';

export function useExpandedSections(sectionConfigs: SectionConfig[]) {
  const stored = useChecklistSectionsStore((s) => s.expandedSections);
  const setExpandedSections = useChecklistSectionsStore((s) => s.setExpandedSections);

  const expandedSections = useMemo(() => {
    const result: Record<string, boolean> = {};

    sectionConfigs.forEach((s) => {
      result[s.id] = s.id in stored ? stored[s.id] : (s.defaultExpanded ?? true);
    });

    return result;
  }, [stored, sectionConfigs]);

  return [expandedSections, setExpandedSections] as const;
}
