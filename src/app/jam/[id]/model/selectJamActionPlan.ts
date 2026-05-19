import type { WbJamRowDto } from '@/api/model/wb-jam.types';
import { JAM_CARD_CONV_NEGATIVE_RATIO } from '@/app/jam/[id]/formatters';

export const JAM_ACTION_PLAN_MAX_ITEMS = 3;

// Минимум заказов на кластер для статистической значимости — иначе CR случайный.
const MIN_ORDERS = 2;

// ДРР, при котором кластер однозначно жрёт бюджет вхолостую.
const HIGH_DRR_THRESHOLD = 0.25;
// Минимальный расход на РК, чтобы было что исключать — иначе кластер и так не качается.
const MIN_AD_SPEND_RUB = 100;

// Тиры по доле кластера от МАКСИМАЛЬНОЙ частоты среди кластеров SKU
// («% от распределения», а не от суммы summary). Так широкие кластеры,
// которые тянут summary вверх, не утопляют средние:
//   ВЧ (high) > 50% от max — широкие запросы
//   СЧ (mid)  5–50% от max — основной фокус раскачки
//   НЧ (low)  < 5%  от max — узкие, в план не попадают
// Порядок раскачки: СЧ → ВЧ.
export type FrequencyTier = 'low' | 'mid' | 'high';

const TIER_RANK: Record<FrequencyTier, number> = { mid: 0, high: 1, low: 2 };
const HIGH_FREQUENCY_SHARE = 0.5;
const MID_FREQUENCY_SHARE = 0.05;

// «Достаточный охват» кластера — выше него раскачивать уже не нужно.
//   ВЧ: > 10%
//   СЧ: > 50%
//   НЧ: не качаем вообще, порог формальный.
const SUFFICIENT_COVERAGE_BY_TIER: Record<FrequencyTier, number> = {
  high: 0.1,
  mid: 0.5,
  low: 1.01,
};

// Рекомендация по подъёму ставки CPM: чем больше зазор между текущей ценой
// заказа и MAX по строке, тем больше можно прибавить. Формула:
//   подъём = min(30%, (1 − цена/MAX) × 50%)
// Показываем только если подъём ≥ 5%, иначе шум.
// TEMP: перенести на бэк — расчёт рекомендованной ставки должен жить рядом
// с расчётом MAX/цены, чтобы цифры не расходились.
export const computeCpmIncreaseHint = (
  orderPrice: number | null,
  maxOrderAdjusted: number | null,
): number | null => {
  if (orderPrice === null || maxOrderAdjusted === null) return null;

  if (maxOrderAdjusted <= 0) return null;

  if (orderPrice >= maxOrderAdjusted) return null;

  const headroom = 1 - orderPrice / maxOrderAdjusted;
  const suggested = Math.min(0.3, headroom * 0.5);

  if (suggested < 0.05) return null;

  return suggested;
};

// Конкретная новая ставка CPM = текущая × (1 + рекомендованный %).
// Возвращаем null, если текущая ставка не выставлена (тогда показываем только %).
// TEMP: перенести на бэк вместе с computeCpmIncreaseHint.
export const computeSuggestedCpm = (
  currentCpm: number | null,
  cpmIncrease: number | null,
): number | null => {
  if (currentCpm === null || cpmIncrease === null) return null;

  if (currentCpm <= 0) return null;

  return currentCpm * (1 + cpmIncrease);
};

// TEMP: перенести на бэк — добавить поле frequencyTier в WbJamRowDto,
// чтобы классификация совпадала с расчётами в sw-back / sl-back.
const classifyTier = (rowFrequency: number, maxFrequency: number): FrequencyTier => {
  if (maxFrequency <= 0) return 'low';

  const share = rowFrequency / maxFrequency;

  if (share > HIGH_FREQUENCY_SHARE) return 'high';

  if (share >= MID_FREQUENCY_SHARE) return 'mid';

  return 'low';
};

export interface JamActionPlanItem {
  row: WbJamRowDto;
  summaryCardConv: number;
  tier: FrequencyTier;
}

export interface JamExclusionItem {
  row: WbJamRowDto;
  summaryCardConv: number;
  summaryTotalSum: number | null;
  isOrderPriceLossy: boolean;
}

const compareNumberDesc = (a: number, b: number) => {
  if (a < b) return 1;

  if (a > b) return -1;

  return 0;
};

const compareNumberAsc = (a: number, b: number) => {
  if (a < b) return -1;

  if (a > b) return 1;

  return 0;
};

const isOrderPriceLossy = (row: WbJamRowDto): boolean => {
  if (row.orderPrice === null || row.maxOrderAdjusted === null) return false;

  return row.orderPrice > row.maxOrderAdjusted;
};

export const selectJamActionPlan = (
  rows: WbJamRowDto[],
  summary: WbJamRowDto | null,
): JamActionPlanItem[] => {
  if (!summary) return [];

  const summaryConv = summary.cartConvJam;

  if (summaryConv === null) return [];

  // Если общий охват по SKU = 0, значит РК ещё не запускалась — бэку нечего
  // прогнозировать в ordersPotential. Тогда не требуем поле, ранжируем по
  // текущим заказам (см. сортировку ниже).
  const noCampaignRun = (summary.coveragePerc ?? 0) === 0;

  // Максимальная частота среди кластеров SKU — основа классификации тира
  // («% от распределения»). См. classifyTier выше.
  let maxFrequency = 0;

  for (const row of rows) {
    const f = row.totalFrequency ?? 0;

    if (f > maxFrequency) maxFrequency = f;
  }

  // «Норм развит» — хотя бы один СЧ/ВЧ-кластер уже достиг достаточного охвата
  // для своего тира. Если ни один — фиксируем только 1 запрос (концентрация),
  // иначе — до трёх. Считаем по всем строкам SKU, не только по кандидатам.
  let hasAnyDeveloped = false;

  for (const row of rows) {
    if (row.totalFrequency === null) continue;

    if (row.coveragePerc === null) continue;

    const tier = classifyTier(row.totalFrequency, maxFrequency);

    if (tier === 'low') continue;

    if (row.coveragePerc >= SUFFICIENT_COVERAGE_BY_TIER[tier]) {
      hasAnyDeveloped = true;
      break;
    }
  }

  const enriched: JamActionPlanItem[] = [];

  for (const row of rows) {
    if (row.cartConvJam === null) continue;

    // Допустимо до -30% от средней конв. карточки SKU (тот же порог, что
    // отделяет «красную» зону для исключений). Кластеры из этой зоны ещё
    // имеет смысл качать.
    if (row.cartConvJam <= summaryConv * JAM_CARD_CONV_NEGATIVE_RATIO) continue;

    if (row.coveragePerc === null) continue;

    if (row.totalOrders === null) continue;

    if (row.totalOrders < MIN_ORDERS) continue;

    if (row.weightedAveragePosition === null) continue;

    if (row.weightedAveragePosition <= 0) continue;

    if (row.orderPrice !== null && row.maxOrderAdjusted !== null) {
      if (row.orderPrice >= row.maxOrderAdjusted) continue;
    }

    if (!noCampaignRun && row.ordersPotential === null) continue;

    const tier = classifyTier(row.totalFrequency ?? 0, maxFrequency);

    // НЧ не качаем вообще. Исключение — no-campaign режим: там потенциал
    // не считается и ранжируем по фактическим заказам, относительная доля
    // частоты вторична (узкий кластер с реальными продажами полезнее
    // широкого без них).
    if (tier === 'low' && !noCampaignRun) continue;

    // Если охват уже выше «достаточного» для тира — раскачивать не нужно.
    if (row.coveragePerc >= SUFFICIENT_COVERAGE_BY_TIER[tier]) continue;

    enriched.push({ row, summaryCardConv: summaryConv, tier });
  }

  // Сортировка зависит от того, была ли уже РК на SKU:
  //   • Если РК была — приоритет тир (СЧ → ВЧ → НЧ), внутри тира заказы desc,
  //     потом потенциал прибыли. Тир — основной маркер «куда вкладывать деньги».
  //   • Если РК ещё не запускалась (noCampaignRun) — приоритет фактическим
  //     заказам desc: бэк ещё не считал потенциал, и кластер с реальными
  //     продажами интереснее ВЧ с нулевыми продажами. Тир — вторичный тай-брейк.
  const sorted = [...enriched].sort((a, b) => {
    if (noCampaignRun) {
      const byOrders = compareNumberDesc(a.row.totalOrders ?? 0, b.row.totalOrders ?? 0);

      if (byOrders !== 0) return byOrders;

      const byTier = compareNumberAsc(TIER_RANK[a.tier], TIER_RANK[b.tier]);

      if (byTier !== 0) return byTier;

      return compareNumberDesc(a.row.totalFrequency ?? 0, b.row.totalFrequency ?? 0);
    }

    const byTier = compareNumberAsc(TIER_RANK[a.tier], TIER_RANK[b.tier]);

    if (byTier !== 0) return byTier;

    const byOrders = compareNumberDesc(a.row.totalOrders ?? 0, b.row.totalOrders ?? 0);

    if (byOrders !== 0) return byOrders;

    const byProfit = compareNumberDesc(a.row.profitPotential ?? 0, b.row.profitPotential ?? 0);

    if (byProfit !== 0) return byProfit;

    return compareNumberDesc(a.row.totalFrequency ?? 0, b.row.totalFrequency ?? 0);
  });

  // Если ни один кластер ещё не «норм развит» — фиксируем только 1 запрос
  // (концентрация ресурсов до достижения первого «норм»). Иначе — до 3.
  const limit = hasAnyDeveloped ? JAM_ACTION_PLAN_MAX_ITEMS : 1;

  return sorted.slice(0, limit);
};

// Кандидаты на исключение из ключевых фраз РК — два независимых правила:
//   1) Цена заказа > MAX заказа по строке — каждый заказ кластер делает убыточным.
//   2) Конверсия карточки сильно ниже средней по SKU И ДРР высокий И есть расход —
//      деньги уходят в кластер, который карточку не двигает.
// Совпадение по любому правилу = в список. Без ограничения top-N: пользователь
// должен видеть все убыточные кластеры. Сортируем по бюджету: где сливаем больше — раньше.
const matchesLowConvHighDrr = (row: WbJamRowDto, summaryConv: number): boolean => {
  if (row.cartConvJam === null) return false;

  if (row.cartConvJam >= summaryConv * JAM_CARD_CONV_NEGATIVE_RATIO) return false;

  if (row.drr === null) return false;

  if (row.drr <= HIGH_DRR_THRESHOLD) return false;

  if (row.totalSum === null) return false;

  if (row.totalSum < MIN_AD_SPEND_RUB) return false;

  return true;
};

export const selectJamExclusions = (
  rows: WbJamRowDto[],
  summary: WbJamRowDto | null,
): JamExclusionItem[] => {
  if (!summary) return [];

  const summaryConv = summary.cartConvJam;

  if (summaryConv === null || summaryConv <= 0) return [];

  const exclusions = rows.filter(
    (row) => isOrderPriceLossy(row) || matchesLowConvHighDrr(row, summaryConv),
  );

  const sorted = [...exclusions].sort((a, b) => {
    const byBudget = compareNumberDesc(a.totalSum ?? 0, b.totalSum ?? 0);

    if (byBudget !== 0) return byBudget;

    return compareNumberDesc(a.drr ?? 0, b.drr ?? 0);
  });

  return sorted.map((row) => ({
    row,
    summaryCardConv: summaryConv,
    summaryTotalSum: summary.totalSum,
    isOrderPriceLossy: isOrderPriceLossy(row),
  }));
};
