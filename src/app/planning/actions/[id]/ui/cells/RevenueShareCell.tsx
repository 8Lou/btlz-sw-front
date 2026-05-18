import { formatCurrencyRubNullable } from '@/utils/format';
import type { ActionPlanRow } from '../../model/action-plan.types';

interface Props {
  row: ActionPlanRow;
}

export const RevenueShareCell = ({ row }: Props) => (
  <div className="tabular-nums">
    <div>{(row.revenueShare * 100).toFixed(1)}%</div>
    <div className="text-xs text-gray-700">
      {formatCurrencyRubNullable(row.buyouts30d ?? 0, 0, 0)} / 30Д
    </div>
  </div>
);
