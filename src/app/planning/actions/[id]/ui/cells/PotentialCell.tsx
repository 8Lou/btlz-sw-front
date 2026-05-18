import clsx from 'clsx';
import type { ActionPlanRow } from '../../model/action-plan.types';
import { formatRub } from './helpers';

interface Props {
  row: ActionPlanRow;
}

export const PotentialCell = ({ row }: Props) => (
  <div className="flex flex-col items-end leading-tight tabular-nums">
    <span className="text-sm font-medium">
      {row.profitPotential == null || row.profitPotential <= 0 ? (
        <span className="text-gray-500">—</span>
      ) : (
        <span className="text-emerald-600">+{formatRub(row.profitPotential)}</span>
      )}
    </span>
    <div className="mt-1.5 flex flex-col items-end text-[11px] text-gray-700 leading-tight">
      <span className="whitespace-nowrap">Прибыль вчера:</span>
      {row.profitYesterday == null ? (
        <span className="text-gray-500">—</span>
      ) : (
        <span className={clsx(row.profitYesterday < 0 ? 'text-rose-600' : 'text-emerald-600')}>
          {row.profitYesterday > 0 ? '+' : ''}
          {formatRub(row.profitYesterday)}
        </span>
      )}
    </div>
  </div>
);
