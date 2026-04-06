import { useState } from 'react';
import type { SectionConfig } from '@/shared/ui/section-bar-table';

export function useExpandedSections(sectionConfigs: SectionConfig[]) {
  return useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    sectionConfigs.forEach((s) => {
      initial[s.id] = s.defaultExpanded ?? true;
    });
    return initial;
  });
}
