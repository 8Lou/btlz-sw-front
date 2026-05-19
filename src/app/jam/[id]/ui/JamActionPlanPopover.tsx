'use client';

import { useMemo } from 'react';
import Popover from '@/shared/ui/popover/PopoverWithTriggerRoot';
import Button from '@/shared/ui/button/Button';
import { PlanningIcon } from '@/icons';
import type { WbJamRowDto } from '@/api/model/wb-jam.types';
import { selectJamActionPlan, selectJamExclusions } from '@/app/jam/[id]/model/selectJamActionPlan';
import { PopoverContent } from '@/app/jam/[id]/ui/action-plan/PopoverContent';

interface Props {
  rows: WbJamRowDto[];
  summary: WbJamRowDto | null;
  onSelectCluster: (textCluster: string) => void;
}

export const JamActionPlanPopover = ({ rows, summary, onSelectCluster }: Props) => {
  const grow = useMemo(() => selectJamActionPlan(rows, summary), [rows, summary]);
  const exclude = useMemo(() => selectJamExclusions(rows, summary), [rows, summary]);
  const totalCount = grow.length + exclude.length;
  const isReady = rows.length > 0;

  return (
    <Popover
      content={<PopoverContent grow={grow} exclude={exclude} onClusterClick={onSelectCluster} />}
      trigger="click"
      placement="bottomLeft"
      forceInnerStyles={{ padding: 0 }}
    >
      <Button
        variant="outline"
        size="sm"
        leftIcon={<PlanningIcon width={16} height={16} color="var(--color-primary-500)" />}
        disabled={!isReady}
        aria-label="Открыть план действий"
        className="!text-primary-600 !border-primary-300 hover:!bg-primary-50"
      >
        План действий{totalCount > 0 ? ` (${totalCount})` : ''}
      </Button>
    </Popover>
  );
};
