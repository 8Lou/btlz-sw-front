import clsx from 'clsx';
import SortIcon from '@/shared/ui/table/SortIcon';
import type { ReactNode } from 'react';
import type { PlanningColumnSortIconState } from '@/app/planning/month/[id]/blocks/utils';

export type PlanningSortHeaderState = PlanningColumnSortIconState;

interface PlanningTwoRowSortHeaderProps {
  title: ReactNode;
  titleClassName: string;
  subRowClassName: string;
  subContent: ReactNode;
  canSort: boolean;
  sortState: PlanningColumnSortIconState;
}

/** Двухстрочный заголовок колонки с опциональной иконкой сортировки во второй строке */
export function PlanningTwoRowSortHeader({
  title,
  titleClassName,
  subRowClassName,
  subContent,
  canSort,
  sortState,
}: PlanningTwoRowSortHeaderProps) {
  return (
    <div className="flex h-full min-h-0 w-full min-w-0 flex-col">
      <div className={titleClassName}>{title}</div>
      <div className={clsx(subRowClassName, 'relative', canSort && 'pr-5')}>
        {subContent}
        {canSort && (
          <span
            className="pointer-events-none absolute right-0.5 top-1/2 -translate-y-1/2"
            aria-hidden
          >
            <SortIcon width={14} height={14} sortState={sortState} />
          </span>
        )}
      </div>
    </div>
  );
}
