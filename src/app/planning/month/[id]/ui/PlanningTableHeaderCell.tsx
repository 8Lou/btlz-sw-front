'use client';

import clsx from 'clsx';
import { HeaderCell, type HeaderCellProps } from '@/shared/ui/table/StyledTable';

export const PlanningTableHeaderCell = (props: HeaderCellProps) => {
  const { className, ...rest } = props;

  return (
    <HeaderCell
      {...rest}
      className={clsx(className, 'h-auto! min-h-0! overflow-visible! pt-1.5!')}
    />
  );
}
