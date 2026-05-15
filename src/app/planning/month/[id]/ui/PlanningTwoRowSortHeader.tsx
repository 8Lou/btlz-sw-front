import clsx from 'clsx';
import SortIcon from '@/shared/ui/table/SortIcon';
import type { KeyboardEvent, MouseEvent, ReactNode } from 'react';
import type { PlanningColumnSortIconState } from '@/app/planning/month/[id]/blocks/utils';

export type PlanningSortHeaderState = PlanningColumnSortIconState;

interface PlanningTwoRowSortHeaderProps {
  title: ReactNode;
  titleClassName: string;
  subRowClassName: string;
  subContent: ReactNode;
  canSort: boolean;
  sortState: PlanningColumnSortIconState;
  onSortClick?: (event: MouseEvent | KeyboardEvent) => void;
  subRowOnly?: boolean;
}

/** Двухстрочный заголовок колонки с опциональной иконкой сортировки во второй строке */
export const PlanningTwoRowSortHeader = ({
  title,
  titleClassName,
  subRowClassName,
  subContent,
  canSort,
  sortState,
  onSortClick,
  subRowOnly = false,
}: PlanningTwoRowSortHeaderProps) => {
  const handleClick = canSort ? onSortClick : undefined;
  const handleKeyDown = canSort
    ? (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key !== 'Enter' && event.key !== ' ') return;

        event.preventDefault();
        onSortClick?.(event);
      }
    : undefined;

  return (
    <div
      className={clsx('flex h-full min-h-0 w-full min-w-0 flex-col', canSort && 'cursor-pointer')}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      role={canSort ? 'button' : undefined}
      tabIndex={canSort ? 0 : undefined}
    >
      {!subRowOnly ? <div className={titleClassName}>{title}</div> : null}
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
