'use client';

import {
  formatCurrencyRubNullable,
  formatFractionPercentNullable,
  formatNumberNullable,
} from '@/utils/format';
import {
  computeCpmIncreaseHint,
  computeSuggestedCpm,
  type JamActionPlanItem,
} from '@/app/jam/[id]/model/selectJamActionPlan';
import { ClusterLink, CpmRaiseAction, MetricLine } from '@/app/jam/[id]/ui/action-plan/atoms';

export const GrowItem = ({
  item,
  onClusterClick,
}: {
  item: JamActionPlanItem;
  onClusterClick: (text: string) => void;
}) => {
  const { row, summaryCardConv } = item;
  const cpmIncrease = computeCpmIncreaseHint(row.orderPrice, row.maxOrderAdjusted);
  const suggestedCpm = computeSuggestedCpm(row.cpmApi, cpmIncrease);

  return (
    <div className="rounded-lg border border-green-200 bg-white p-3 flex flex-col gap-2">
      <ClusterLink text={row.textCluster} onClick={onClusterClick} />
      <div className="flex flex-col gap-1">
        <MetricLine
          label="Конв. карточки"
          value={`${formatFractionPercentNullable(row.cartConvJam)} · средн. ${formatFractionPercentNullable(summaryCardConv)}`}
        />
        <MetricLine
          label="Охват кластера"
          value={formatFractionPercentNullable(row.coveragePerc)}
        />
        <MetricLine
          label="Средняя позиция"
          value={formatNumberNullable(row.weightedAveragePosition)}
        />
        <MetricLine
          label="Цена заказа / MAX"
          value={`${formatCurrencyRubNullable(row.orderPrice, 0)} / ${formatCurrencyRubNullable(row.maxOrderAdjusted, 0)}`}
        />
        <MetricLine
          label="Заказов сейчас / потенц."
          value={`${formatNumberNullable(row.totalOrders)} / ${formatNumberNullable(row.ordersPotential)}`}
        />
        <MetricLine
          label="Потенц. прибыли"
          value={formatCurrencyRubNullable(row.profitPotential, 0)}
        />
      </div>
      {cpmIncrease !== null && (
        <CpmRaiseAction increase={cpmIncrease} suggestedCpm={suggestedCpm} />
      )}
    </div>
  );
};
