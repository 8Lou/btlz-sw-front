'use client';

import type { JamActionPlanItem, JamExclusionItem } from '@/app/jam/[id]/model/selectJamActionPlan';
import { GrowItem } from '@/app/jam/[id]/ui/action-plan/GrowItem';
import { ExcludeItem } from '@/app/jam/[id]/ui/action-plan/ExcludeItem';

export const PopoverContent = ({
  grow,
  exclude,
  onClusterClick,
}: {
  grow: JamActionPlanItem[];
  exclude: JamExclusionItem[];
  onClusterClick: (text: string) => void;
}) => {
  if (grow.length === 0 && exclude.length === 0) {
    return (
      <div className="w-80 p-3 text-xs leading-snug text-gray-700">
        По текущему диапазону действий не подобрано — нет кластеров для развития или исключения.
      </div>
    );
  }

  return (
    <div className="w-96 flex flex-col gap-4 p-3">
      {grow.length > 0 && (
        <div className="flex flex-col gap-2">
          <div className="text-sm font-semibold text-emerald-700">
            Зафиксировать ({grow.length})
          </div>
          <div className="flex flex-col gap-2">
            {grow.map((item) => (
              <GrowItem key={item.row.textCluster} item={item} onClusterClick={onClusterClick} />
            ))}
          </div>
        </div>
      )}
      {exclude.length > 0 && (
        <div className="flex flex-col gap-2">
          <div className="text-sm font-semibold text-danger-700">
            Исключить из РК ({exclude.length})
          </div>
          <div className="flex flex-col gap-2">
            {exclude.map((item) => (
              <ExcludeItem key={item.row.textCluster} item={item} onClusterClick={onClusterClick} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
