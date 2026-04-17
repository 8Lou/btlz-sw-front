'use client';

import clsx from 'clsx';
import { TruncatedTextWithTooltip } from '@/shared/ui/tooltip';
import { useChecklistStore } from '@/app/checklist/[id]/model/checklistStore';
import type { WbWarning } from '@/api/model';

interface WarningGroup {
  name: string;
  items: Pick<WbWarning, 'indicator' | 'problem' | 'hypothesis'>[];
}

function groupWarnings(warnings: WbWarning[]): WarningGroup[] {
  const map = new Map<string, WarningGroup>();
  for (const w of warnings) {
    const existing = map.get(w.group);
    if (existing) {
      existing.items.push({ indicator: w.indicator, problem: w.problem, hypothesis: w.hypothesis });
    } else {
      map.set(w.group, {
        name: w.group,
        items: [{ indicator: w.indicator, problem: w.problem, hypothesis: w.hypothesis }],
      });
    }
  }
  return Array.from(map.values());
}

export const WarningsColumnHeader = () => {
  const warnings = useChecklistStore((s) => s.warnings);
  return <span>Опасности ({warnings.length})</span>;
};

const headerCellClass = 'font-medium text-sm leading-5 tracking-[0.00625rem] text-black';
const indicatorColClass = 'w-28 shrink-0';

const WarningsList = () => {
  const warnings = useChecklistStore((s) => s.warnings);
  const groups = groupWarnings(warnings);

  if (warnings.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-sm text-gray-500">
        Нет опасностей
      </div>
    );
  }

  return (
    <div className="flex flex-col w-full h-full overflow-y-auto overflow-x-hidden shadow-none!">
      <div className="sticky top-0 z-10 flex h-10 shrink-0 bg-gray-200 border-b border-gray-300">
        <div
          className={clsx(
            indicatorColClass,
            'h-full flex items-center justify-center',
            headerCellClass,
          )}
        >
          Показатель
        </div>
        <div className={clsx('flex-1 h-full flex items-center justify-center', headerCellClass)}>
          Проблема
        </div>
        <div className={clsx('flex-1 h-full flex items-center justify-center', headerCellClass)}>
          Гипотеза
        </div>
      </div>

      {groups.map((group) => (
        <div key={group.name}>
          <div
            className={clsx(
              'h-10 flex items-center justify-center bg-blue-200 border-b border-gray-300',
              headerCellClass,
            )}
          >
            {group.name}
          </div>

          {group.items.map((item, idx) => (
            <div key={idx} className="flex border-b border-gray-300 items-stretch">
              <div
                className={clsx(indicatorColClass, 'px-3 py-2 flex items-center', headerCellClass)}
              >
                {item.indicator}
              </div>
              <div className="flex items-center flex-3 min-w-0 px-3 py-2 border-l border-gray-500 text-sm leading-[120%] text-black">
                <TruncatedTextWithTooltip
                  text={item.problem}
                  position="left"
                  className="line-clamp-3"
                />
              </div>
              <div className="flex items-center flex-4 min-w-0 px-3 py-2 border-l border-gray-500 text-sm leading-[120%] text-black">
                <TruncatedTextWithTooltip
                  text={item.hypothesis}
                  position="left"
                  className="line-clamp-3"
                />
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
};

export default WarningsList;
