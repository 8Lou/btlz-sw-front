import clsx from 'clsx';
import { filterWarningsByCriticals } from '../../model/loadActionPlan';
import type { ActionPlanRow } from '../../model/action-plan.types';
import { renderGoal } from './helpers';

const sevDot: Record<number, string> = {
  3: 'bg-rose-500',
  2: 'bg-amber-500',
  1: 'bg-gray-400',
};

interface Props {
  row: ActionPlanRow;
}

export const GoalCausesCell = ({ row }: Props) => {
  const visibleWarnings = filterWarningsByCriticals(row.warnings, row.criticalIssues);
  const hasReasons = visibleWarnings.length > 0 || row.criticalIssues.length > 0;

  return (
    <div className="flex flex-col gap-1.5 leading-snug">
      <div className="text-[14px]">
        <span className="font-semibold">Цель: </span>
        <span className="text-[12px] text-gray-900">{renderGoal(row.goal)}</span>
      </div>
      {row.howTo && (
        <div className="text-[14px]">
          <span className="font-semibold">Что: </span>
          <span className="text-[12px] text-gray-900">{renderGoal(row.howTo)}</span>
        </div>
      )}
      {hasReasons && (
        <div className="text-[14px]">
          <span className="font-semibold">Причины:</span>
          <ul className="mt-0.5 flex flex-col gap-0.5 text-[12px] text-gray-900">
            {row.criticalIssues.map((c) => (
              <li
                key={`critical-${c.kind}`}
                className="flex items-start gap-1.5 text-rose-700 font-medium"
              >
                <span aria-hidden>🔥</span>
                <span className="min-w-0 flex-1">{c.label}</span>
              </li>
            ))}
            {visibleWarnings.map((w) => (
              <li key={w.slug} className="flex items-start gap-1.5">
                <span
                  className={clsx(
                    'mt-1 inline-block h-1.5 w-1.5 shrink-0 rounded-full',
                    sevDot[w.severity ?? 0] ?? 'bg-gray-300',
                  )}
                  title={w.severity != null ? `Критичность ${w.severity}` : undefined}
                />
                <span className="min-w-0 flex-1">
                  <span className="font-medium">{w.indicator}:</span> {renderGoal(w.problem)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
