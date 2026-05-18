'use client';

import React, { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { routes } from '@/routes/routes';
import { usePlanningDropdown } from '@/hooks/usePlanningDropdown';
import { useWorkspaceNavigation } from '@/hooks/useWorkspaceNavigation';
import PlanningIcon from '@/icons/PlanningIcon';
import MinusIcon from '@/icons/MinusIcon';
import PlusIcon from '@/icons/PlusIcon';
import InfoTooltip from '@/shared/ui/tooltip/InfoTooltip';
import { isDevEnvironment } from '@/shared/consts/environment';
import { useFeatureFlag } from '@/features/feature-flags';
import { handleKeyboardActivation } from '@/shared/utils/keyboardUtils';
import { scrollPlanningGroupIntoView } from './lib/scrollPlanningGroupIntoView';
import styles from './Sidebar.module.scss';
import clsx from 'clsx';

type PlanningSection = Parameters<typeof routes.PLANNING>[0];

const PLANNING_SUB_ITEMS: { section: PlanningSection; label: string }[] = [
  { section: 'month', label: 'Месяц' },
  { section: 'season', label: 'Сезон' },
  { section: 'summary', label: 'Сводный' },
  { section: 'actions', label: 'Действия' },
  { section: 'giveaways', label: 'Раздачи' },
];

interface PlanningGroupProps {
  workspaceId?: string;
  isCollapsed: boolean;
  setIsCollapsed: (value: boolean) => void;
  disabled?: boolean;
}

export const PlanningGroup: React.FC<PlanningGroupProps> = ({
  workspaceId,
  isCollapsed,
  setIsCollapsed,
  disabled = false,
}) => {
  const pathname = usePathname();
  const planningGroupRef = useRef<HTMLDivElement | null>(null);
  const { navigateToWorkspaceRoute } = useWorkspaceNavigation();
  const { isPlanningOpen, setIsPlanningOpen, togglePlanning, isAnyPlanningRouteActive } =
    usePlanningDropdown(workspaceId, isCollapsed);
  const isActionsEnabled = useFeatureFlag('PAGE_PLANNING_ACTIONS');

  useEffect(() => {
    if (!isPlanningOpen || disabled || isCollapsed) return;

    return scrollPlanningGroupIntoView({ planningGroup: planningGroupRef.current });
  }, [isPlanningOpen, disabled, isCollapsed]);

  const getPlanningRoute = (section: PlanningSection) => {
    if (!workspaceId) return '';

    return routes.PLANNING(section, workspaceId);
  };

  const isActiveRoute = (href: string) => {
    if (!href) return false;

    return pathname === href;
  };

  const handleSubItemClick = (section: PlanningSection) => {
    if (workspaceId) {
      const subHref = getPlanningRoute(section);

      navigateToWorkspaceRoute(subHref, true);
      setIsCollapsed(true);
    }
  };

  const handleCollapsedClick = () => {
    if (disabled) return;

    setIsCollapsed(false);
    setIsPlanningOpen(true);
  };

  if (isCollapsed) {
    return (
      <InfoTooltip text="Планирование" position="right">
        <div
          className={clsx('flex justify-center', {
            'cursor-pointer': !disabled,
            'cursor-not-allowed opacity-50': disabled,
          })}
          onClick={handleCollapsedClick}
        >
          <div
            className={clsx(
              'flex items-center p-3 text--gray-800 transition-all duration-200 rounded-lg',
              {
                'font-medium bg-gray-100': isAnyPlanningRouteActive() && !disabled,
                'font-normal': !isAnyPlanningRouteActive() || disabled,
              },
            )}
          >
            <PlanningIcon
              color={
                isAnyPlanningRouteActive() && !disabled
                  ? 'var(--color-primary-600)'
                  : 'var(--color-gray-500)'
              }
            />
          </div>
        </div>
      </InfoTooltip>
    );
  }

  return (
    <div ref={planningGroupRef} className={styles.planningGroup}>
      <div
        className={clsx(
          'flex items-center p-3 text--gray-800 transition-all duration-200 rounded-lg',
          {
            'cursor-pointer': !disabled,
            'cursor-not-allowed opacity-50': disabled,
            'font-medium bg-gray-100': isAnyPlanningRouteActive() && !disabled,
            'font-normal': !isAnyPlanningRouteActive() || disabled,
          },
        )}
        onClick={disabled ? undefined : togglePlanning}
        role="button"
        tabIndex={disabled ? -1 : 0}
        onKeyDown={disabled ? undefined : (e) => handleKeyboardActivation(e, togglePlanning)}
      >
        <div className="flex-shrink-0">
          <PlanningIcon
            color={
              isAnyPlanningRouteActive() && !disabled
                ? 'var(--color-primary-700)'
                : 'var(--color-gray-500)'
            }
          />
        </div>
        <span
          className={clsx('ml-3 text-base overflow-hidden whitespace-nowrap inline-block flex-1', {
            'font-medium bg-gray-100 text-primary-700': isAnyPlanningRouteActive() && !disabled,
          })}
        >
          Планирование
        </span>
        <div className="flex-shrink-0 ml-2">
          {isPlanningOpen ? (
            <MinusIcon width={16} height={16} color="var(--color-gray-500)" />
          ) : (
            <PlusIcon width={16} height={16} color="var(--color-gray-500)" />
          )}
        </div>
      </div>

      {isPlanningOpen && !disabled && (
        <div className={styles.planningSubmenu}>
          <div className={styles.planningSubmenuLine} />
          {PLANNING_SUB_ITEMS.filter(({ section }) => {
            if (section === 'actions') return isActionsEnabled;

            return isDevEnvironment ? true : !['season', 'summary', 'giveaways'].includes(section);
          }).map(({ section, label }) => {
            const subHref = getPlanningRoute(section);
            const isSubActive = isActiveRoute(subHref);

            return (
              <div
                key={section}
                className={clsx(styles.planningSubItem, {
                  [styles.planningSubItemActive]: isSubActive,
                })}
                onClick={(e) => {
                  e.preventDefault();
                  handleSubItemClick(section);
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => handleKeyboardActivation(e, () => handleSubItemClick(section))}
              >
                <div
                  className={clsx(styles.planningSubItemBullet, {
                    [styles.planningSubItemBulletActive]: isSubActive,
                  })}
                />
                <span className="text-sm">{label}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
