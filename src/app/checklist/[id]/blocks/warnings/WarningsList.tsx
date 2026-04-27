'use client';

import clsx from 'clsx';
import { TruncatedTextWithTooltip } from '@/shared/ui/tooltip';
import { useChecklistStore } from '@/app/checklist/[id]/model/checklistStore';
import type { WbWarning } from '@/api/model';

interface WarningGroup {
  name: string;
  items: Pick<WbWarning, 'indicator' | 'problem' | 'hypothesis' | 'severity'>[];
}

const WARNING_GROUP_ORDER = [
  'Трафик',
  'Прибыль',
  'Конверсии',
  'Карточка товара',
  'Остатки',
  'Наблюдения',
] as const;
const WARNING_GROUP_ORDER_MAP = new Map<string, number>(
  WARNING_GROUP_ORDER.map((group, index) => [group, index]),
);

function groupWarnings(warnings: WbWarning[]): WarningGroup[] {
  const map = new Map<string, WarningGroup>();
  for (const w of warnings) {
    const existing = map.get(w.group);
    if (existing) {
      existing.items.push({
        indicator: w.indicator,
        problem: w.problem,
        hypothesis: w.hypothesis,
        severity: w.severity,
      });
    } else {
      map.set(w.group, {
        name: w.group,
        items: [
          {
            indicator: w.indicator,
            problem: w.problem,
            hypothesis: w.hypothesis,
            severity: w.severity,
          },
        ],
      });
    }
  }
  return Array.from(map.values()).sort((a, b) => {
    const aOrder = WARNING_GROUP_ORDER_MAP.get(a.name) ?? Number.MAX_SAFE_INTEGER;
    const bOrder = WARNING_GROUP_ORDER_MAP.get(b.name) ?? Number.MAX_SAFE_INTEGER;

    if (aOrder !== bOrder) {
      return aOrder - bOrder;
    }

    return a.name.localeCompare(b.name, 'ru');
  });
}

export const WarningsColumnHeader = () => {
  const warnings = useChecklistStore((s) => s.warnings);
  return <span>Опасности ({warnings.length})</span>;
};

const headerCellClass = 'font-medium text-sm leading-5 tracking-[0.00625rem] text-black';
const warningColumnConfigs = [
  {
    key: 'indicator',
    title: 'Показатель',
    headerClassName: 'w-25 h-full flex items-center justify-center',
    cellClassName: clsx('w-25 px-3 py-2 flex items-center', headerCellClass),
    useTooltip: false,
  },
  {
    key: 'problem',
    title: 'Проблема',
    headerClassName: 'w-50 h-full flex items-center justify-center',
    cellClassName:
      'w-50 flex items-center min-w-0 px-3 py-2 border-l border-gray-500 text-sm leading-[120%] text-black',
    useTooltip: true,
  },
  {
    key: 'hypothesis',
    title: 'Гипотеза',
    headerClassName: 'w-50 h-full flex items-center justify-center',
    cellClassName:
      'w-50 flex items-center min-w-0 px-3 py-2 border-l border-gray-500 text-sm leading-[120%] text-black',
    useTooltip: true,
  },
  {
    key: 'severity',
    title: 'Крит.',
    headerClassName: 'w-15.75 h-full flex items-center justify-center',
    cellClassName:
      'w-15.75 flex items-center justify-center min-w-0 px-3 py-2 border-l border-gray-500 text-sm leading-[120%] text-black',
    useTooltip: true,
  },
] as const;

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
        {warningColumnConfigs.map((column) => (
          <div key={column.key} className={clsx(column.headerClassName, headerCellClass)}>
            {column.title}
          </div>
        ))}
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
              {warningColumnConfigs.map((column) => (
                <div key={column.key} className={column.cellClassName}>
                  {column.useTooltip ? (
                    <TruncatedTextWithTooltip
                      text={item[column.key]}
                      position="left"
                      className="line-clamp-3"
                    />
                  ) : (
                    item[column.key]
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
};

export default WarningsList;
