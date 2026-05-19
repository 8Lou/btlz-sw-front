'use client';

import {
  formatCurrencyRubNullable,
  formatFractionPercentNullable,
  formatNumberNullable,
} from '@/utils/format';
import { type JamExclusionItem } from '@/app/jam/[id]/model/selectJamActionPlan';
import { ClusterLink, MetricLine, SalesShareWarning } from '@/app/jam/[id]/ui/action-plan/atoms';

// Если кластер даёт >30% всех заказов SKU — при исключении из РК
// можно лишиться существенного объёма продаж. Предупреждаем плашкой.
const SALES_SHARE_WARNING_THRESHOLD = 0.3;

// TEMP: перенести на бэк — нужно поле adSpendShare (доля кластера от общего бюджета РК).
const computeBudgetShare = (rowSum: number | null, summarySum: number | null): number | null => {
  if (rowSum === null || summarySum === null || summarySum <= 0) return null;

  return rowSum / summarySum;
};

export const ExcludeItem = ({
  item,
  onClusterClick,
}: {
  item: JamExclusionItem;
  onClusterClick: (text: string) => void;
}) => {
  const { row, summaryCardConv, summaryTotalSum, isOrderPriceLossy } = item;
  const budgetShare = computeBudgetShare(row.totalSum, summaryTotalSum);
  const showWarning = row.salesPercent !== null && row.salesPercent > SALES_SHARE_WARNING_THRESHOLD;

  return (
    <div className="rounded-lg border border-danger-200 bg-white p-3 flex flex-col gap-2">
      <ClusterLink text={row.textCluster} onClick={onClusterClick} />
      {showWarning && <SalesShareWarning />}
      <div className="flex flex-col gap-1">
        <MetricLine
          label="Конв. карточки"
          value={`${formatFractionPercentNullable(row.cartConvJam)} · средн. ${formatFractionPercentNullable(summaryCardConv)}`}
        />
        <MetricLine label="ДРР" value={formatFractionPercentNullable(row.drr)} />
        <MetricLine
          label="Цена заказа / MAX"
          value={`${formatCurrencyRubNullable(row.orderPrice, 0)} / ${formatCurrencyRubNullable(row.maxOrderAdjusted, 0)}`}
          alert={isOrderPriceLossy}
        />
        <MetricLine
          label="Расход на РК"
          value={`${formatCurrencyRubNullable(row.totalSum, 0)} (${formatFractionPercentNullable(budgetShare)} от бюджета)`}
        />
        <MetricLine
          label="Заказов"
          value={`${formatNumberNullable(row.totalOrders)} (${formatFractionPercentNullable(row.salesPercent)} от заказов)`}
        />
      </div>
    </div>
  );
};
