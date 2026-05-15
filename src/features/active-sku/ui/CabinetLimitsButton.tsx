'use client';

import { useState } from 'react';
import { Button } from '@/shared/ui/button';
import Popover from '@/shared/ui/popover/PopoverWithTriggerRoot';
import type { WbCardsFilterTrackedCabinetLimits } from '@/api';

interface Props {
  cabinets: WbCardsFilterTrackedCabinetLimits[];
}

export const CabinetLimitsButton = ({ cabinets }: Props) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <Popover
      trigger="click"
      offset={8}
      shiftX={131}
      placement="bottomLeft"
      visible={isOpen}
      onVisibleChange={setIsOpen}
      clickOutSideClb={() => setIsOpen(false)}
      content={
        <div className="w-105 py-3">
          <button
            type="button"
            onClick={() => setIsCollapsed((value) => !value)}
            className="w-full px-4 pb-2 flex items-center justify-between text-sm text-gray-700 hover:text-gray-900"
          >
            <span className="font-medium">Лимиты по кабинетам</span>
            <span className="text-lg leading-none">{isCollapsed ? '+' : '−'}</span>
          </button>
          {!isCollapsed && (
            <div className="flex flex-col gap-2 px-4">
              {cabinets.length === 0 && (
                <div className="text-sm text-gray-500 py-4 text-center">Кабинетов нет</div>
              )}
              {cabinets.map((cabinet) => (
                <CabinetLimitRow key={cabinet.sid} cabinet={cabinet} />
              ))}
            </div>
          )}
        </div>
      }
    >
      <Button size="sm" variant="outline" disabled={cabinets.length === 0}>
        Лимиты
      </Button>
    </Popover>
  );
};

interface CabinetLimitRowProps {
  cabinet: WbCardsFilterTrackedCabinetLimits;
}

const CabinetLimitRow = ({ cabinet }: CabinetLimitRowProps) => {
  const {
    name,
    activeCount,
    totalSkuCount,
    limit,
    activationsUsedThisMonth = 0,
    activationsLimitThisMonth,
  } = cabinet;

  const hasProductLimit = limit !== undefined;
  const denominatorText = hasProductLimit
    ? limit === null
      ? '∞'
      : String(limit)
    : String(totalSkuCount);
  const over = hasProductLimit ? limit !== null && activeCount > limit : false;
  const atLimit = hasProductLimit
    ? limit !== null && limit > 0 && activeCount === limit
    : totalSkuCount > 0 && activeCount === totalSkuCount;
  const activeColor = over ? 'text-red-600' : atLimit ? 'text-amber-600' : 'text-gray-700';

  const hasActivations = activationsLimitThisMonth !== undefined && activationsLimitThisMonth !== null;
  const activationsExhausted =
    hasActivations && activationsUsedThisMonth >= (activationsLimitThisMonth as number);
  const activationsColor = activationsExhausted ? 'text-red-600' : 'text-gray-700';

  return (
    <div className="rounded-md border border-gray-300 px-3 py-2 text-sm">
      <div className="font-medium text-gray-900 mb-1">{name}</div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
        <div>
          <span className="text-gray-500">Активных: </span>
          <span className={`font-semibold ${activeColor}`}>
            {activeCount}/{denominatorText}
          </span>
        </div>
        {/* TODO: Появится в будущем с бека */}
        {hasActivations && (
          <div>
            <span className="text-gray-500">Переключений за месяц: </span>
            <span className={`font-semibold ${activationsColor}`}>
              {activationsUsedThisMonth}/{activationsLimitThisMonth}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
