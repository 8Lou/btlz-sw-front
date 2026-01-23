import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { routes } from '@/routes/routes';

type PlanningSection = Parameters<typeof routes.PLANNING>[0];

const PLANNING_SECTIONS: PlanningSection[] = ['month', 'season', 'summary', 'actions', 'giveaways'];

export function usePlanningDropdown(workspaceId?: string, isCollapsed?: boolean) {
  const pathname = usePathname();
  const [isPlanningOpen, setIsPlanningOpen] = useState(false);

  // Check scheduling routes activity
  const isAnyPlanningRouteActive = () => {
    if (!workspaceId) return false;
    return PLANNING_SECTIONS.some(section => 
      pathname === routes.PLANNING(section, workspaceId)
    );
  };

  // Automatically open the list if the scheduling route is active
  useEffect(() => {
    const isActive = workspaceId && PLANNING_SECTIONS.some(section => 
      pathname === routes.PLANNING(section, workspaceId)
    );
    if (isActive && !isCollapsed) {
      setIsPlanningOpen(true);
    }
  }, [pathname, isCollapsed, workspaceId]);

  const togglePlanning = () => setIsPlanningOpen(prev => !prev);

  return {
    isPlanningOpen,
    setIsPlanningOpen,
    togglePlanning,
    isAnyPlanningRouteActive,
  };
}
