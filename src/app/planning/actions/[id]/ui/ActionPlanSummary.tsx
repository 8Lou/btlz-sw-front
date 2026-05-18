// TEMP: перенести на бэк. Агрегаты «Убытков/мес», «Потенциал/мес», «Остатки»
// по filteredRows считаются на клиенте (sum/reduce/×30 над доменными полями
// API — profitYesterday, profitPotential, stocksRub/Units). Нарушает
// .rules/CALCULATIONS_BACKEND.md осознанно: после переноса
// (sl-back/.claude/plans/20260513000000_action-plan-v2-backend.md, Фаза 4)
// этот блок должен отдавать готовые числа из summary endpoint'а под фильтр.
import clsx from 'clsx';
import { formatCurrencyRubNullable } from '@/utils/format';
import type { ActionPlanRow } from '../model/action-plan.types';

interface Props {
  tasks: ActionPlanRow[];
  className?: string;
}

export const ActionPlanSummary = ({ tasks, className }: Props) => {
  // Убыток и остатки считаем по уникальным SKU, чтобы не задваивать.
  const seenSku = new Set<number>();
  let lossPerDay = 0;
  let stocksUnitsTotal = 0;
  let stocksRubTotal = 0;

  for (const t of tasks) {
    if (seenSku.has(t.nmId)) continue;

    seenSku.add(t.nmId);

    if (t.profitYesterday != null && t.profitYesterday < 0) lossPerDay += t.profitYesterday;

    if (t.stocksUnits != null) stocksUnitsTotal += t.stocksUnits;

    if (t.stocksRub != null) stocksRubTotal += t.stocksRub;
  }

  // На одном SKU задачи внутри одной категории — альтернативные рычаги (нельзя
  // одновременно «повысить CPM Поиск» и «увеличить бюджет Поиск» и сложить эффекты).
  // Берём max в каждой паре (nm, category), потом суммируем по категориям и SKU.
  const potentialByNmCat = new Map<string, number>();

  for (const t of tasks) {
    if (t.profitPotential == null || t.profitPotential <= 0) continue;

    const key = `${t.nmId}:${t.category}`;
    const cur = potentialByNmCat.get(key) ?? 0;

    if (t.profitPotential > cur) potentialByNmCat.set(key, t.profitPotential);
  }

  const potentialPerDay = [...potentialByNmCat.values()].reduce((s, v) => s + v, 0);

  return (
    <div className={clsx('flex items-center gap-6 px-4 h-12 text-sm', className)}>
      <div className="flex items-center gap-2">
        <span className="inline-block w-2.5 h-2.5 rounded-full bg-rose-500" />
        <span className="text-gray-700">Убытков:</span>
        <span className="font-semibold text-rose-600">
          {formatCurrencyRubNullable(lossPerDay * 30, 0, 0)}/мес
        </span>
      </div>
      <div className="flex items-center gap-2">
        <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500" />
        <span className="text-gray-700">Потенциал:</span>
        <span className="font-semibold text-emerald-600">
          +{formatCurrencyRubNullable(potentialPerDay * 30, 0, 0)}/мес
        </span>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-gray-700">Остатки всего:</span>
        <span className="font-semibold text-gray-900">
          {Math.round(stocksUnitsTotal).toLocaleString('ru-RU')} шт
        </span>
        <span className="text-gray-700">/</span>
        <span className="font-semibold text-gray-900">
          {formatCurrencyRubNullable(stocksRubTotal, 0, 0) ?? '—'}
        </span>
      </div>
    </div>
  );
};
