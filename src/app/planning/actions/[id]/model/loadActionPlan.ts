// TEMP: перенести на бэк. Весь модуль — временный расчёт доменной логики
// «Плана действий» на клиенте (синтез опасностей, формулы потенциала, маржа,
// CR, critical-issues, stale-фильтры). Нарушает .rules/CALCULATIONS_BACKEND.md
// осознанно: на проде это должен считать sl-back и отдавать готовые
// ActionPlanRow[]. План переноса:
// sl-back/.claude/plans/20260513000000_action-plan-v2-backend.md (7 фаз).
// snapshot.json — урезанная фикстура (4 SKU); полный дамп — snapshot.local.json
// (gitignored). После готовности бэка модуль становится тонким fetch-клиентом.
import snapshot from './__fixtures__/snapshot.json';
import {
  parseGroup,
  type AbcCategory,
  type ActionPlanResponse,
  type ActionPlanRow,
  type ContributingWarning,
  type CriticalIssue,
  type FocusCategory,
  type FocusSkuRow,
  type ManualOverride,
  type Phase,
  type PhaseRelevance,
  type TaskTint,
  FOCUS_REVENUE_SHARE_THRESHOLD,
  NEW_PRODUCT_AGE_DAYS,
} from './action-plan.types';

interface RawAction {
  action_id: string;
  description: string | null;
}

interface RawWarning {
  nm_id: number;
  slug: string;
  indicator: string;
  problem: string;
  hypothesis: string | null;
  group: string;
  severity: number | null;
  actions: RawAction[] | null;
  // Привязка к конкретному кластеру: если задана, warning попадёт в отдельный
  // bucket (action × cluster_text), чтобы причины и цель относились к одному
  // кластеру. Применяется к Jam-возможностям и slug'ам avg_pos_cluster_N_*.
  clusterScope?: string;
}

interface RawCard {
  nm_id: number;
  title: string | null;
  vendor_code: string | null;
  created_at?: string | null;
}

interface RawBuyout30 {
  nm_id: number;
  buyouts_30d: number | string | null;
}

interface RawMaxValues {
  nm_id: number;
  max_drr: number | null;
  max_cpc: number | null;
  max_cart_price: number | null;
  max_order_price: number | null;
  max_cpm: number | null;
}

interface RawSubject {
  nm_id: number;
  cart_to_order_subject: number | null;
  click_to_cart_subject: number | null;
  click_to_order_subject: number | null;
  card_rating_subject: number | null;
  buyout_percent_subject: number | null;
  ctr_auto_subject: number | null;
  ctr_search_subject: number | null;
}

interface RawClusterCoverage {
  nm_id: number;
  date: string;
  num_clusters: number;
  total_frequency: number;
  total_open_card: number;
  coverage_weighted: number | null;
  // Реалистичный «потолок» открытий с учётом ширины кластеров:
  // широкие (freq≥5000) → 10%, средние → 30%, узкие → 70%.
  realistic_max_open_card: number;
  realistic_coverage: number | null;
  // Резерв: дополнительные открытия в день, если каждый кластер дотянуть до tier-target.
  gap_open_card: number;
  num_under_target: number;
}

interface RawTopCluster {
  nm_id: number;
  rank: number;
  cluster_text: string;
  frequency: number;
}

// Подневная выгрузка из WB Jam: per-cluster метрики на каждый день.
// Загружается из таблицы wb_search_texts (snapshot фронта в snapshot.json).
interface RawJamCluster {
  nm_id: number;
  text: string;
  date: string;
  frequency: number | null;
  avg_position: number | null;
  open_card: number | null;
  add_to_cart: number | null;
  orders: number | null;
  visibility: number | null;
  open_to_cart_pct: number | null;
  cart_to_order_pct: number | null;
}

type ChecklistRow = Record<string, unknown> & {
  date: string;
  nm_id: number;
};

interface RawSnapshot {
  date: string;
  datesIncluded: string[];
  workspaceId: number;
  cards: RawCard[];
  buyouts30d: RawBuyout30[];
  checklist3d: ChecklistRow[];
  warnings: RawWarning[];
  maxValues: RawMaxValues[] | null;
  subjects: RawSubject[] | null;
  clusterCoverage?: RawClusterCoverage[] | null;
  topClusters?: RawTopCluster[] | null;
  jamClusters?: RawJamCluster[] | null;
}

const TARGET_MARGIN = 0.15;
// На сливе playbook другой (см. метод «Распродажа неликвида»):
//   1) Полки — стоп. Не подключаем до выхода CTR в плюс.
//   2) В Поиске — точечная Ручная РК через биддер на 1–2 кластера с продажами,
//      охватом <70% и CR заказа выше средней. Остальное — автоисключение.
//   3) Параллельно — тест 3–5 новых обложек, копирование контента у лидера
//      категории по CR корзин.
//   4) Цена ↓ только при положительной марже до ДРР; иначе только конверсии.
//   5) После роста объёма — плавный price_up.
//
// Полностью скрываем поставки, баллы за отзывы, негатив, тесты CTR Полки.
// Действия, которые требуют запущенной РК. Если за последние 3 дня ad spend
// = 0, эти действия не имеют смысла (нечего снижать/повышать/оптимизировать).
// Единственное РК-action, которое наоборот предполагает её запуск/увеличение,
// — increase_adv_budget_* (не в этом списке).
const REQUIRES_RK_RUNNING = new Set([
  'reduce_cpm',
  'reduce_cpm_poisk',
  'reduce_cpm_polki',
  'reduce_cpm_cpc',
  'increase_cpm',
  'increase_cpm_poisk',
  'increase_cpm_polki',
  'optimize_clusters',
  'fix_cluster',
  'test_ctr_poisk',
  'test_ctr_polki',
  'audit_rk',
  'stop_rk',
  'stop_rk_poisk',
  'stop_rk_polki',
  'stop_rk_vnesh',
  'redistribute_traffic_poisk',
  'redistribute_traffic_polki',
  'close_duplicate_rk',
]);

const LIQUIDATE_SUPPRESSED_ACTIONS = new Set([
  'supply',
  'audit_postavka',
  'on_balli',
  'negative',
  'test_ctr_polki',
]);
// Все Полки-действия → stop_rk_polki. Общая «оптимизация кластеров» →
// fix_cluster (точечная фиксация под биддер). Поиск-actions (CPM/бюджет
// в Поиске, test_ctr_poisk, content_improve, price_up/down, fix_unit_economics)
// сохраняем как есть.
const LIQUIDATE_ACTION_REMAP: Record<string, string> = {
  reduce_cpm_polki: 'stop_rk_polki',
  increase_cpm_polki: 'stop_rk_polki',
  increase_adv_budget_polki: 'stop_rk_polki',
  redistribute_traffic_poisk: 'stop_rk_polki',
  optimize_clusters: 'fix_cluster',
  audit_rk: 'stop_rk_polki',
  reduce_cpm: 'stop_rk_polki',
  reduce_cpm_cpc: 'stop_rk_polki',
  increase_cpm: 'stop_rk_polki',
};
// Понижать цену имеет смысл только если есть запас по марже ДО ДРР: именно
// её мы режем, опуская цену до СПП (реклама тут ни при чём). При
// marg_without_adv < 20% места на price_down нет — вместо неё предлагаем
// сначала разобрать состав затрат (fix_unit_economics).
const MIN_MARGIN_FOR_PRICE_DOWN = 0.2;

function toNumber(value: unknown): number | null {
  if (value == null) return null;

  if (typeof value === 'number') return Number.isFinite(value) ? value : null;

  const parsed = Number(value);

  return Number.isFinite(parsed) ? parsed : null;
}

interface SkuChecklistContext {
  yesterday: ChecklistRow | null;
  // Все строки чек-листа за окно (отсортированы по date asc), для трендовых проверок.
  daysSorted: ChecklistRow[];
  threeDayAvgMargin: number | null;
  threeDayAvgBuyoutsRub: number | null;
  threeDayProfitSum: number | null;
  maxValues: RawMaxValues | null;
  subject: RawSubject | null;
  // Покрытие кластеров на yesterday (если данные есть).
  clusterCoverage: RawClusterCoverage | null;
  // Топ-N кластеров по частоте (для подстановки имени в цели).
  topClusters: RawTopCluster[];
  // Подневная Jam-аналитика per cluster_text (asc по date) — для подстановки
  // конкретных метрик кластера в текст задачи (позиция, частота, открытия).
  jamByCluster: Map<string, RawJamCluster[]>;
}

function buildChecklistIndex(raw: RawSnapshot): Map<number, SkuChecklistContext> {
  const yesterdayDate = raw.date;
  const byNm = new Map<number, ChecklistRow[]>();

  for (const row of raw.checklist3d) {
    const list = byNm.get(row.nm_id) ?? [];

    list.push(row);
    byNm.set(row.nm_id, list);
  }

  const maxByNm = new Map<number, RawMaxValues>();

  for (const m of raw.maxValues ?? []) maxByNm.set(m.nm_id, m);

  const subjByNm = new Map<number, RawSubject>();

  for (const s of raw.subjects ?? []) subjByNm.set(s.nm_id, s);

  // Кластерное покрытие: берём строку на yesterday (или последнюю доступную).
  const coverageByNm = new Map<number, RawClusterCoverage>();

  for (const c of raw.clusterCoverage ?? []) {
    const existing = coverageByNm.get(c.nm_id);

    if (!existing || c.date > existing.date) coverageByNm.set(c.nm_id, c);
  }

  // Топ-кластеры per nm, отсортированы по rank.
  const topClustersByNm = new Map<number, RawTopCluster[]>();

  for (const c of raw.topClusters ?? []) {
    const list = topClustersByNm.get(c.nm_id) ?? [];

    list.push(c);
    topClustersByNm.set(c.nm_id, list);
  }

  for (const list of topClustersByNm.values()) list.sort((a, b) => a.rank - b.rank);

  // Jam: индексируем по nm_id → cluster_text → [строки по дням asc].
  const jamByNm = new Map<number, Map<string, RawJamCluster[]>>();

  for (const j of raw.jamClusters ?? []) {
    let perCluster = jamByNm.get(j.nm_id);

    if (!perCluster) {
      perCluster = new Map<string, RawJamCluster[]>();
      jamByNm.set(j.nm_id, perCluster);
    }

    const list = perCluster.get(j.text) ?? [];

    list.push(j);
    perCluster.set(j.text, list);
  }

  for (const perCluster of jamByNm.values()) {
    for (const list of perCluster.values()) {
      list.sort((a, b) => (a.date < b.date ? -1 : 1));
    }
  }

  const result = new Map<number, SkuChecklistContext>();

  for (const [nm, list] of byNm) {
    const sorted = [...list].sort((a, b) => (a.date < b.date ? -1 : 1));
    const yest = list.find((r) => r.date === yesterdayDate) ?? null;
    const margins = list
      .map((r) => toNumber(r.marg_with_adv))
      .filter((v): v is number => v !== null);
    const buyouts = list
      .map((r) => toNumber(r.orders_buyouts_sum_rub))
      .filter((v): v is number => v !== null);
    const profits = list
      .map((r) => toNumber(r.profit_with_adv))
      .filter((v): v is number => v !== null);

    result.set(nm, {
      yesterday: yest,
      daysSorted: sorted,
      threeDayAvgMargin: margins.length
        ? margins.reduce((s, v) => s + v, 0) / margins.length
        : null,
      threeDayAvgBuyoutsRub: buyouts.length
        ? buyouts.reduce((s, v) => s + v, 0) / buyouts.length
        : null,
      threeDayProfitSum: profits.length ? profits.reduce((s, v) => s + v, 0) : null,
      maxValues: maxByNm.get(nm) ?? null,
      subject: subjByNm.get(nm) ?? null,
      clusterCoverage: coverageByNm.get(nm) ?? null,
      topClusters: topClustersByNm.get(nm) ?? [],
      jamByCluster: jamByNm.get(nm) ?? new Map(),
    });
  }

  return result;
}

// ABC-анализ — формула из RNP (src/wb/wbRnp/wbRnp.model.getCardsData.sql).
// Считается per SKU из агрегатов 3-дневного чек-листа.
// TEMP: перенести на бэк — ABC-анализ.
function computeAbcCategories(raw: RawSnapshot): Map<number, AbcCategory> {
  interface Agg {
    buyoutsSum: number;
    profitBeforeAdv: number;
    profitWithAdv: number;
    sebesTimesCount: number;
  }
  const agg = new Map<number, Agg>();

  for (const row of raw.checklist3d) {
    const nm = row.nm_id;
    const a = agg.get(nm) ?? {
      buyoutsSum: 0,
      profitBeforeAdv: 0,
      profitWithAdv: 0,
      sebesTimesCount: 0,
    };

    a.buyoutsSum += toNumber(row.orders_buyouts_sum_rub) ?? 0;
    a.profitBeforeAdv += toNumber(row.profit_without_adv) ?? 0;
    a.profitWithAdv += toNumber(row.profit_with_adv) ?? 0;
    const sebes = toNumber(row.sebes_rub) ?? 0;
    const count = toNumber(row.orders_buyouts_count) ?? 0;

    a.sebesTimesCount += sebes * count;
    agg.set(nm, a);
  }

  const enriched = Array.from(agg.entries())
    .map(([nm, a]) => ({
      nm,
      buyoutsSum: a.buyoutsSum,
      profitBeforeAdv: a.profitBeforeAdv,
      roi: a.sebesTimesCount > 0 ? a.profitBeforeAdv / a.sebesTimesCount : 0,
      krrr: a.profitBeforeAdv > 0 ? a.profitWithAdv / a.profitBeforeAdv : 0,
    }))
    .filter((e) => e.buyoutsSum > 0 || e.profitBeforeAdv > 0);

  const totalBuyouts = enriched.reduce((s, e) => s + e.buyoutsSum, 0);
  const totalProfitPos = enriched.reduce((s, e) => s + Math.max(e.profitBeforeAdv, 0), 0);

  // running cumulative percent — sorted desc by metric
  const cumulBuyouts = new Map<number, number>();
  let running = 0;

  for (const e of [...enriched].sort((a, b) => b.buyoutsSum - a.buyoutsSum)) {
    running += e.buyoutsSum;
    cumulBuyouts.set(e.nm, totalBuyouts > 0 ? running / totalBuyouts : 1);
  }

  const cumulProfit = new Map<number, number>();

  running = 0;

  for (const e of [...enriched].sort((a, b) => b.profitBeforeAdv - a.profitBeforeAdv)) {
    running += Math.max(e.profitBeforeAdv, 0);
    cumulProfit.set(e.nm, totalProfitPos > 0 ? running / totalProfitPos : 1);
  }

  const abcLetterByPercent = (p: number): 'A' | 'B' | 'C' =>
    p <= 0.8 ? 'A' : p <= 0.95 ? 'B' : 'C';
  const abcLetterByRoi = (roi: number): 'A' | 'B' | 'C' =>
    roi > 0.7 ? 'A' : roi > 0.5 ? 'B' : 'C';
  const abcLetterByKrrr = (krrr: number): 'A' | 'B' | 'C' =>
    krrr > 0.8 ? 'A' : krrr >= 0.5 ? 'B' : 'C';
  const score = (l: 'A' | 'B' | 'C'): number => (l === 'A' ? 100 : l === 'B' ? 50 : 15);

  const result = new Map<number, AbcCategory>();

  for (const e of enriched) {
    const cb = abcLetterByPercent(cumulBuyouts.get(e.nm) ?? 1);
    const cp = abcLetterByPercent(cumulProfit.get(e.nm) ?? 1);
    const cr = abcLetterByRoi(e.roi);
    const ck = abcLetterByKrrr(e.krrr);
    const total = score(cb) * 0.2 + score(cp) * 0.2 + score(cr) * 0.35 + score(ck) * 0.25;
    let abc: AbcCategory;

    if (total > 80) abc = 'retain';
    else if (total > 60) abc = 'top_grow';
    else if (total >= 40) abc = 'grow';
    else abc = 'liquidate';

    result.set(e.nm, abc);
  }

  return result;
}

function deriveBasePhase(abc: AbcCategory | null, ageDays: number | null): Phase {
  if (ageDays != null && ageDays < NEW_PRODUCT_AGE_DAYS) return 'new';

  if (!abc) return 'profit_growth';

  switch (abc) {
    case 'liquidate':
      return 'liquidation';
    case 'retain':
      return 'maintain';
    case 'top_grow':
      return 'traffic_growth';
    case 'grow':
      return 'profit_growth';
  }
}

function applyManualPhaseOverrides(base: Phase, ov: ManualOverride): Phase {
  switch (ov.intent) {
    case 'capital_out':
      return 'liquidation';
    case 'awaiting_supply':
    case 'awaiting_season':
      return 'maintain';
    case 'max_profit':
      return 'profit_growth';
    case 'ramp_up':
      return 'traffic_growth';
    default:
      return base;
  }
}

// Ждём поставку — подавляем рекламный пуш и снижение цены до прихода товара.
function suppressedByIntent(actionId: string, ov: ManualOverride): boolean {
  if (ov.intent !== 'awaiting_supply') return false;

  return [
    'increase_cpm_poisk',
    'increase_cpm_polki',
    'increase_adv_budget_poisk',
    'increase_adv_budget_polki',
    'optimize_clusters',
    'redistribute_traffic',
    'check_entry_points',
    'check_external_traffic',
    'price_down',
  ].includes(actionId);
}

// Релевантность задачи в текущей фазе SKU. Карта action_id × phase → active|secondary|suppressed.
const PHASE_RELEVANCE: Record<string, Record<Phase, PhaseRelevance>> = {
  // Поставка
  supply: {
    new: 'active',
    liquidation: 'suppressed',
    profit_growth: 'active',
    traffic_growth: 'active',
    maintain: 'active',
  },
  rebalance_stocks: {
    new: 'secondary',
    liquidation: 'suppressed',
    profit_growth: 'active',
    traffic_growth: 'active',
    maintain: 'active',
  },
  // Цена
  price_up: {
    new: 'suppressed',
    liquidation: 'suppressed',
    profit_growth: 'active',
    traffic_growth: 'secondary',
    maintain: 'secondary',
  },
  price_down: {
    new: 'suppressed',
    liquidation: 'active',
    profit_growth: 'secondary',
    traffic_growth: 'suppressed',
    maintain: 'secondary',
  },
  fix_unit_economics: {
    new: 'secondary',
    liquidation: 'active',
    profit_growth: 'active',
    traffic_growth: 'secondary',
    maintain: 'secondary',
  },
  check_price_correctness: {
    new: 'secondary',
    liquidation: 'active',
    profit_growth: 'active',
    traffic_growth: 'secondary',
    maintain: 'secondary',
  },
  // Реклама
  reduce_cpm: {
    new: 'secondary',
    liquidation: 'active',
    profit_growth: 'active',
    traffic_growth: 'suppressed',
    maintain: 'active',
  },
  optimize_clusters: {
    new: 'secondary',
    liquidation: 'suppressed',
    profit_growth: 'active',
    traffic_growth: 'active',
    maintain: 'active',
  },
  redistribute_traffic: {
    new: 'secondary',
    liquidation: 'suppressed',
    profit_growth: 'active',
    traffic_growth: 'active',
    maintain: 'active',
  },
  meta_suppress: {
    new: 'suppressed',
    liquidation: 'active',
    profit_growth: 'secondary',
    traffic_growth: 'suppressed',
    maintain: 'secondary',
  },
  increase_cpm_poisk: {
    new: 'suppressed',
    liquidation: 'suppressed',
    profit_growth: 'secondary',
    traffic_growth: 'active',
    maintain: 'secondary',
  },
  increase_cpm_polki: {
    new: 'suppressed',
    liquidation: 'suppressed',
    profit_growth: 'secondary',
    traffic_growth: 'active',
    maintain: 'secondary',
  },
  increase_adv_budget_poisk: {
    new: 'suppressed',
    liquidation: 'suppressed',
    profit_growth: 'secondary',
    traffic_growth: 'active',
    maintain: 'secondary',
  },
  increase_adv_budget_polki: {
    new: 'suppressed',
    liquidation: 'suppressed',
    profit_growth: 'secondary',
    traffic_growth: 'active',
    maintain: 'secondary',
  },
  check_entry_points: {
    new: 'active',
    liquidation: 'suppressed',
    profit_growth: 'secondary',
    traffic_growth: 'active',
    maintain: 'active',
  },
  check_external_traffic: {
    new: 'active',
    liquidation: 'suppressed',
    profit_growth: 'secondary',
    traffic_growth: 'active',
    maintain: 'active',
  },
  // Контент
  content_improve: {
    new: 'secondary',
    liquidation: 'suppressed',
    profit_growth: 'active',
    traffic_growth: 'active',
    maintain: 'active',
  },
  test_ctr_poisk: {
    new: 'active',
    liquidation: 'suppressed',
    profit_growth: 'active',
    traffic_growth: 'active',
    maintain: 'active',
  },
  test_ctr_polki: {
    new: 'active',
    liquidation: 'suppressed',
    profit_growth: 'active',
    traffic_growth: 'active',
    maintain: 'active',
  },
  work_with_reviews: {
    new: 'active',
    liquidation: 'suppressed',
    profit_growth: 'active',
    traffic_growth: 'active',
    maintain: 'active',
  },
};

function deriveRelevance(actionId: string, phase: Phase): PhaseRelevance {
  return PHASE_RELEVANCE[actionId]?.[phase] ?? 'secondary';
}

function computeProductAgeDays(
  createdAt: string | null | undefined,
  refDate: string,
): number | null {
  if (!createdAt) return null;

  const cleaned = createdAt.split('.')[0]; // drop microseconds
  const created = new Date(`${cleaned}Z`);
  const ref = new Date(`${refDate}T00:00:00Z`);

  if (Number.isNaN(created.getTime()) || Number.isNaN(ref.getTime())) return null;

  const ms = ref.getTime() - created.getTime();

  return Math.max(0, Math.floor(ms / (1000 * 60 * 60 * 24)));
}

// Маппинг action_id → группа из справочника Опасности 2.0, лист «Действия».
// Канонический источник — файл xlsx, не локальные предположения.
const ACTION_TO_CATEGORY: Record<string, FocusCategory> = {
  // Остатки
  supply: 'stocks',
  audit_postavka: 'stocks',
  // Трафик (вся реклама, кластеры, CTR-тест)
  reduce_cpm: 'traffic',
  reduce_cpm_poisk: 'traffic',
  reduce_cpm_polki: 'traffic',
  reduce_cpm_cpc: 'traffic',
  increase_cpm_poisk: 'traffic',
  increase_cpm_polki: 'traffic',
  increase_adv_budget_poisk: 'traffic',
  increase_adv_budget_polki: 'traffic',
  optimize_clusters: 'traffic',
  redistribute_traffic_poisk: 'traffic',
  redistribute_traffic_polki: 'traffic',
  test_ctr_poisk: 'traffic',
  test_ctr_polki: 'traffic',
  stop_rk: 'traffic',
  stop_rk_poisk: 'traffic',
  stop_rk_polki: 'traffic',
  stop_rk_vnesh: 'traffic',
  audit_rk: 'traffic',
  fix_cluster: 'traffic',
  close_duplicate_rk: 'traffic',
  // Прибыль
  price_up: 'profit',
  fix_unit_economics: 'profit',
  // Конверсии (контент, рейтинг, отзывы, снижение цены)
  content_improve: 'conversions',
  on_balli: 'conversions',
  negative: 'conversions',
  price_down: 'profit',
};

// Канонические описания действий (берутся с бэка через warnings.actions[].description,
// но если бэк не прислал — используем эти).
const ACTION_DESCRIPTION_FALLBACK: Record<string, string> = {
  supply: 'Поставить товар',
  audit_postavka: 'Аудит поставки',
  reduce_cpm: 'Снизить CPM',
  reduce_cpm_poisk: 'Снизить CPM Поиск',
  reduce_cpm_polki: 'Снизить CPM Полки',
  reduce_cpm_cpc: 'Снизить CPM СРС РК',
  increase_cpm_poisk: 'Повысить CPM Поиск',
  increase_cpm_polki: 'Повысить CPM Полки',
  increase_adv_budget_poisk: 'Увеличить бюджет на РК Поиск',
  increase_adv_budget_polki: 'Увеличить бюджет на РК Полки',
  optimize_clusters: 'Оптимизировать кластеры в Джем',
  redistribute_traffic_poisk: 'Перераспределить трафик c Поиск на Полки',
  redistribute_traffic_polki: 'Перераспределить трафик с Полки на Поиск',
  test_ctr_poisk: 'Тест CTR Поиск',
  test_ctr_polki: 'Тест CTR Полки',
  stop_rk: 'Пауза все РК',
  stop_rk_poisk: 'Пауза РК Поиск',
  stop_rk_polki: 'Пауза РК Полки',
  stop_rk_vnesh: 'Пауза РК внешка',
  audit_rk: 'Аудит РК',
  fix_cluster: 'Фиксация кластера',
  close_duplicate_rk: 'Убрать дубль РК',
  price_up: 'Поднять цену до СПП',
  price_down: 'Понизить цену до СПП',
  fix_unit_economics: 'Разобрать состав затрат',
  content_improve: 'Тест контента карточки (слайды, rich)',
  on_balli: 'Включить баллы за отзывы',
  negative: 'Перекрыть негатив',
};

// Конкретная инструкция «как делать» по action_id. Один-два предложения —
// чтобы менеджер видел, что именно делать руками, а не общее направление.
// Для fix_cluster подставляем имя кластера в runtime (см. deriveHowTo).
const ACTION_HOW_TO: Record<string, string> = {
  supply: 'Запланируйте поставку до целевого запаса, проверьте равномерность размеров и цветов.',
  audit_postavka:
    'Сверьте остатки по размерам и цветам с продажами, дозакажите дефицитные позиции, утилизируйте мёртвые.',
  reduce_cpm:
    'Снижайте CPM на 5–10% каждый день, пока ДРР не уйдёт под MAX. Параллельно отключайте неэффективные кластеры в Джем.',
  reduce_cpm_poisk:
    'Снижайте CPM в Поиске на 5–10% каждый день до целевого ДРР. Сохраняйте только кластеры с CR выше средней.',
  reduce_cpm_polki:
    'Снижайте CPM в Полках на 5–10% каждый день до целевого ДРР. Отключайте кластеры с цена_заказа выше MAX.',
  reduce_cpm_cpc:
    'Поэтапно снижайте максимальный CPC в СРС-РК, исключайте кластеры, превышающие MAX_CPC.',
  increase_cpm: 'Поднимайте CPM на 10% каждый день до целевой позиции в выдаче, отслеживайте ДРР.',
  increase_cpm_poisk:
    'Поднимайте CPM в Поиске на 10% в день до удержания в ТОП-10 по релевантным кластерам.',
  increase_cpm_polki: 'Поднимайте CPM в Полках на 10% в день до целевой доли показов.',
  increase_adv_budget_poisk:
    'Увеличьте дневной бюджет РК Поиск на 20–30%. Следите за ДРР — при росте отключайте слабые кластеры.',
  increase_adv_budget_polki:
    'Увеличьте дневной бюджет РК Полки на 20–30%. Контролируйте ДРР — при росте снизьте CPM.',
  optimize_clusters:
    'Откройте Джем: отключите кластеры с CR ниже средней по карточке, поднимите CPM на 3–5 кластеров с CR выше средней.',
  redistribute_traffic_poisk:
    'Снизьте бюджет Поиска, освободившиеся средства перенесите на Полки (там cheaper acquisition).',
  redistribute_traffic_polki:
    'Снизьте бюджет Полок, освободившиеся средства перенесите на Поиск (там cheaper acquisition).',
  test_ctr_poisk: 'Тестируйте минимум 3 новые обложки в Ручной РК Поиск, оставьте лучшую по CTR.',
  test_ctr_polki:
    'Тестируйте минимум 3 новые обложки в Авто-РК Полки (Единая ставка), оставьте лучшую по CTR.',
  stop_rk:
    'Остановите все рекламные кампании по SKU. Дождитесь падения ДРР, потом запускайте заново.',
  stop_rk_poisk: 'Остановите рекламу в Поиске для этого SKU.',
  stop_rk_polki: 'Остановите рекламу в Полках для этого SKU.',
  stop_rk_vnesh: 'Отключите внешние рекламные кампании (Яндекс, ВК и т.п.) на этот SKU.',
  audit_rk: 'Проверьте РК: ставки по кластерам, бюджет, минус-фразы, корректность гео и аудитории.',
  fix_cluster:
    'В Ручной РК Поиск через биддер зафиксируйте кластер, поэтапно поднимайте CPM на 10% в день до целевой позиции.',
  close_duplicate_rk:
    'Открыты две РК одновременно (Единая и Ручная ставка) — деньги съедают друг друга. Сравните ДРР/CPC по обеим, оставьте ту, где показатели лучше, вторую остановите.',
  price_up:
    'Плавно увеличивайте цену до СПП на 1% каждый день, отслеживайте % заказов и CR из корзины — при падении остановите.',
  price_down: 'Плавно снижайте цену на 1–2% в день, предел — маржа до ДРР 0%.',
  fix_unit_economics:
    'Проверьте состав затрат: комиссия WB, логистика, упаковка, поставщик, налоги. Найдите минимум 3% запаса.',
  content_improve:
    'Сделайте [сравнение карточек](https://seller.wildberries.ru/platform-analytics/cards-comparison) товара с вашими топовыми конкурентами. Изучите слайды у лидера категории по CR корзины. Создайте ТЗ с максимально похожим контентом под ваш товар для дизайнера. Перепишите название и описание, добавьте rich-контент.',
  on_balli:
    'Включите начисление баллов за отзывы в личном кабинете WB на 7–14 дней, контролируйте поток новых отзывов.',
  negative:
    'Соберите негативные отзывы, ответьте на них, перекройте новыми положительными через раздачи / выкупы.',
};

function deriveHowTo(actionId: string, clusterScope: string | null, abc: AbcCategory): string {
  // На сливе playbook: Полки стоп → конверсии (CTR/контент) → точечная Ручная
  // РК Поиск на 1–2 кластера с продажами через биддер → потом Полки на низкой
  // ставке → плавный price_up.
  if (abc === 'liquidate') {
    if (actionId === 'stop_rk_polki') {
      return 'Полностью остановите РК Полки. Параллельно работайте над CTR/контентом и запустите точечную Ручную РК Поиск на 1–2 кластера с продажами.';
    }

    if (actionId === 'stop_rk' || actionId === 'stop_rk_poisk' || actionId === 'stop_rk_vnesh') {
      return 'Остановите эту РК. На сливе оставляем только точечную Ручную РК Поиск через биддер на 1–2 кластера с продажами.';
    }

    if (actionId === 'fix_cluster') {
      return 'В Джеме найдите 1–2 кластера с продажами, охватом <70% и CR заказа выше средней. Запустите Ручную РК Поиск через биддер на эти запросы, остальное — автоисключение. Дайте отработать 3–5 дней.';
    }

    if (actionId === 'test_ctr_poisk') {
      return 'Найдите в категории товар с лучшим CTR, готовьте ТЗ дизайнеру (фон, посадка, надписи). Тестируйте 3–5 новых обложек в Ручной РК Поиск, оставьте лучшую. После роста CTR — добавьте Полки на низкой ставке.';
    }

    // content_improve / price_down — единый текст из ACTION_HOW_TO.
    if (actionId === 'price_up') {
      return 'После роста объёма продаж — плавно поднимайте цену до СПП на 1% в день, отслеживайте CR из корзины и % заказов.';
    }

    if (actionId === 'fix_unit_economics') {
      // Только на сливе — дилемма «продать сейчас или раскачать».
      return 'Посчитайте, что выгоднее: снизить резко цену и продать сейчас или раскачать обратно через CTR / контент + точечную РК Поиск?';
    }
  }

  const base = ACTION_HOW_TO[actionId];

  if (!base) return '';

  return base;
}

function num(v: unknown): number | null {
  return toNumber(v);
}

function pct(value: number, digits = 0): string {
  return `${(value * 100).toFixed(digits)}%`;
}

// Описание задачи берём только из канонического справочника (xlsx «Действия»),
// никаких суффиксов «в Поиске / в Дальневосточном ФО» — регион/канал
// уходят в текст причины.
function canonicalActionDescription(actionId: string, fallback: string): string {
  return ACTION_DESCRIPTION_FALLBACK[actionId] ?? fallback;
}

// Override: если в БД (shared.wb_warnings_actions) ещё не синхронизирован
// актуальный xlsx «Опасности 2.0», подменяем action_id на канонический.
// Удалить после синхронизации справочника на бэке.
const SLUG_ACTION_OVERRIDE: Record<string, string[]> = {
  // Падение позиции по кластеру → фиксация кластера в Ручной РК + повысить CPM Поиск.
  // Оптимизация в Джем (optimize_clusters) сюда не подходит: это общий аудит, а здесь
  // нужно конкретное действие — зафиксировать конкретный кластер с фразами.
  avg_pos_cluster_1_drop_30: ['fix_cluster', 'increase_cpm_poisk'],
  avg_pos_cluster_2_drop_30: ['fix_cluster', 'increase_cpm_poisk'],
  avg_pos_cluster_3_drop_30: ['fix_cluster', 'increase_cpm_poisk'],
  // Раздельный бюджет: для слагов с явным каналом — мапим напрямую,
  // для неоднозначных (no_adv, stocks_enough_for_more_then_60) дефолт = Поиск.
  cart_price_search_cheaper_polki_50: ['increase_adv_budget_poisk'],
  order_price_search_cheaper_polki_50: ['increase_adv_budget_poisk'],
  cart_price_polki_cheaper_search_50: ['increase_adv_budget_polki'],
  order_price_polki_cheaper_search_50: ['increase_adv_budget_polki'],
  no_adv: ['increase_adv_budget_poisk'],
  drr_underutilized: ['increase_cpm_poisk', 'increase_adv_budget_poisk'],
  stocks_enough_for_more_then_60: ['increase_adv_budget_poisk'],
  // Раздельный CPM: канал определяем по гипотезе/индикатору.
  // card_cr_drop_20_bad_traf убран — CR карточки фильтруется в isWarningStale.
  clicks_drop_more_then_20: ['optimize_clusters', 'increase_cpm_polki'],
  // Тест CTR: канал определяем по типу РК в названии слага.
  cpc_search_grow_without_traffic_growth: ['test_ctr_poisk', 'optimize_clusters'],
  ctr_ark_single_less_then_market: ['test_ctr_polki'],
  ctr_prk_manual_less_then_market: ['test_ctr_poisk'],
  ctr_prk_single_less_then_market: ['test_ctr_poisk'],
  // Дубль РК (Единая ↔ Ручная) — отдельный санитарный action,
  // бэк присылает reduce_cpm, но это не «снизить CPM», это «убрать дубль».
  duplicate_rk_search: ['close_duplicate_rk'],
  duplicate_rk_polki: ['close_duplicate_rk'],
};

// 30-дневная средняя устойчивее: 3-дневная сильно колеблется
// (один нулевой день режет потенциал в 3 раза). Используем monthly/30 как базу.
function avgDailyRevenue(ctx: SkuChecklistContext | null, monthlyBuyouts30d: number): number {
  if (monthlyBuyouts30d > 0) return monthlyBuyouts30d / 30;

  const threeDay = ctx?.threeDayAvgBuyoutsRub ?? 0;

  return threeDay > 0 ? threeDay : 0;
}

function currentDrr(ctx: SkuChecklistContext | null): number {
  const yest = ctx?.yesterday;
  const adv = num(yest?.adv_sum) ?? 0;
  const ord = num(yest?.orders_sum_rub) ?? 0;

  return ord > 0 ? adv / ord : 0;
}

// === Критические опасности ===
//
// Считаем по доступному окну чек-листа (в фикстуре 3Д; в проде — 7Д).
// Для правил «N дней подряд» проверяем все имеющиеся дни. Если окно меньше
// заявленного N — правило срабатывает на full-window match (3Д из 7Д тоже сигнал).
// Если есть critical, перекрывающий warning, — warning не показываем, чтобы
// одна и та же опасность не дублировалась в Причинах (обычной строкой и огоньком).
const CRITICAL_HIDES_WARNINGS: Record<string, (slug: string) => boolean> = {
  drr_above_max_3d: (s) => s === 'exceed_max_drr',
  cpc_or_price_above_max_3d: (s) =>
    s.startsWith('exceed_max_cpc_') ||
    (s.startsWith('cart_price_') && s.endsWith('_exceed_max')) ||
    (s.startsWith('order_price_') && s.endsWith('_exceed_max')),
  low_marg_after_drr: (s) => s === 'marg_with_adv_less_then_5',
  position_drop_30_in_top: (s) => s === 'position_drop_sharp_3d',
  returns_above_10_3d: (s) => s === 'returns_spike_3pct_3d',
  unprofitable_streak: (s) => s === 'marg_low_and_orders_below_market',
  no_sales_with_stocks: (s) => s === 'stocks_enough_for_more_then_60',
  negative_reviews: (s) => s === 'rating_drop_by_01',
  sales_drop_50_vs_avg: (s) => s === 'clicks_drop_more_then_20',
  ctr_drop_30_3d: (s) => s.startsWith('ctr_') && s.endsWith('_less_then_market'),
  ctr_below_subject_half_3d: (s) => s.startsWith('ctr_') && s.endsWith('_less_then_market'),
};

export function filterWarningsByCriticals<T extends { slug: string }>(
  warnings: T[],
  criticals: { kind: string }[],
): T[] {
  if (criticals.length === 0) return warnings;

  const matchers = criticals
    .map((c) => CRITICAL_HIDES_WARNINGS[c.kind])
    .filter((fn): fn is (slug: string) => boolean => Boolean(fn));

  if (matchers.length === 0) return warnings;

  return warnings.filter((w) => !matchers.some((fn) => fn(w.slug)));
}

// Маппинг: какая критическая опасность решается какими действиями.
// Порядок = приоритет: первое существующее действие у SKU забирает critical.
// Включаем не только «полные решения», но и смягчающие, чтобы critical не пропадал.
const CRITICAL_TO_ACTIONS: Record<string, string[]> = {
  drr_above_max_3d: ['reduce_cpm', 'optimize_clusters', 'increase_cpm_poisk', 'increase_cpm_polki'],
  cpc_or_price_above_max_3d: ['reduce_cpm', 'optimize_clusters'],
  low_marg_after_drr: ['optimize_clusters', 'reduce_cpm', 'fix_unit_economics', 'price_up'],
  position_drop_30_in_top: ['optimize_clusters', 'increase_cpm_poisk', 'increase_cpm_polki'],
  returns_above_10_3d: ['content_improve', 'price_down', 'fix_unit_economics'],
  unprofitable_streak: ['fix_unit_economics', 'price_up', 'reduce_cpm', 'optimize_clusters'],
  no_sales_with_stocks: [
    'price_down',
    'increase_adv_budget_poisk',
    'increase_adv_budget_polki',
    'optimize_clusters',
  ],
  negative_reviews: ['on_balli', 'work_with_reviews', 'content_improve'],
  sales_drop_50_vs_avg: [
    'optimize_clusters',
    'increase_adv_budget_poisk',
    'increase_adv_budget_polki',
    'increase_cpm_poisk',
    'increase_cpm_polki',
  ],
  key_size_low_stock: ['supply'],
  // CTR — это про показ→клик в выдаче. Решает ТОЛЬКО тест главного фото / первого
  // слайда (test_ctr_poisk / test_ctr_polki). На content_improve / optimize_clusters
  // не вешаем — они отвечают за CR (клик→корзина→заказ), а не CTR.
  ctr_drop_30_3d: ['test_ctr_poisk', 'test_ctr_polki'],
  ctr_below_subject_half_3d: ['test_ctr_poisk', 'test_ctr_polki'],
};

// Привязывает каждую critical issue к одному действию из списка задач SKU
// (первое существующее в маппинге). Возвращает map action_id → criticals[].
function attachCriticalsToActions(
  criticals: CriticalIssue[],
  availableActionIds: Set<string>,
): Map<string, CriticalIssue[]> {
  const result = new Map<string, CriticalIssue[]>();

  for (const c of criticals) {
    const candidates = CRITICAL_TO_ACTIONS[c.kind] ?? [];
    const target = candidates.find((a) => availableActionIds.has(a));

    if (!target) continue;

    const list = result.get(target) ?? [];

    list.push(c);
    result.set(target, list);
  }

  return result;
}

// TEMP: перенести на бэк — детект critical-issues.
function detectCriticalIssues(ctx: SkuChecklistContext | null): CriticalIssue[] {
  if (!ctx || ctx.daysSorted.length === 0) return [];

  const days = ctx.daysSorted;
  const yest = ctx.yesterday ?? days[days.length - 1];
  const max = ctx.maxValues;
  const issues: CriticalIssue[] = [];
  // «3 дня подряд» — это последние 3 дня окна. days может быть 6 дней (для sales_drop).
  const last3 = days.slice(-3);
  const all = (pred: (r: ChecklistRow) => boolean) => last3.every(pred);
  const some = (pred: (r: ChecklistRow) => boolean) => last3.some(pred);
  // Все critical-labels оперируют относительными окнами (3Д / −3Д…−6Д),
  // конкретные даты не показываем.

  // 1. ДРР > MAX 3 дня подряд
  const maxDrr = num(max?.max_drr);

  if (maxDrr != null && days.length >= 3) {
    const drrAboveAll = all((r) => {
      const ord = num(r.orders_sum_rub) ?? 0;
      const adv = num(r.adv_sum) ?? 0;

      return ord > 0 && adv / ord > maxDrr;
    });

    if (drrAboveAll) {
      const yestOrd = num(yest?.orders_sum_rub) ?? 0;
      const yestAdv = num(yest?.adv_sum) ?? 0;
      const yestDrr = yestOrd > 0 ? yestAdv / yestOrd : 0;

      issues.push({
        kind: 'drr_above_max_3d',
        label: `ДРР ${pct(yestDrr, 1)} > MAX ${pct(maxDrr, 1)} за 3Д`,
      });
    }
  }

  // 2. CPC / цена корзины / цена заказа > MAX 3 дня подряд
  if (days.length >= 3) {
    const cpcAbove =
      max?.max_cpc != null &&
      all((r) => {
        // Взвешенный CPC по всем РК этого SKU за день = adv_sum / clicks.
        // cpc_search в чек-листе считается только по старой Ручной РК Поиск
        // (часто горстка кликов с высокой ставкой) — не репрезентативно.
        const clicks = num(r.clicks) ?? 0;
        const adv = num(r.adv_sum) ?? 0;
        const cpc = clicks > 0 ? adv / clicks : 0;

        return cpc > (max!.max_cpc ?? 0);
      });
    const cartAbove =
      max?.max_cart_price != null &&
      all((r) => (num(r.card_price) ?? 0) > (max!.max_cart_price ?? 0));
    const orderAbove =
      max?.max_order_price != null &&
      all((r) => (num(r.order_price) ?? 0) > (max!.max_order_price ?? 0));
    const labels: string[] = [];

    if (cpcAbove) {
      const yestClicks = num(yest?.clicks) ?? 0;
      const yestAdv = num(yest?.adv_sum) ?? 0;
      const yestCpc = yestClicks > 0 ? yestAdv / yestClicks : 0;

      labels.push(`CPC ${yestCpc.toFixed(1)} > MAX ${(max!.max_cpc ?? 0).toFixed(1)}`);
    }

    if (cartAbove) {
      labels.push(
        `Цена корзины ${(num(yest?.card_price) ?? 0).toFixed(1)} > MAX ${(max!.max_cart_price ?? 0).toFixed(1)}`,
      );
    }

    if (orderAbove) {
      labels.push(
        `Цена заказа ${(num(yest?.order_price) ?? 0).toFixed(1)} > MAX ${(max!.max_order_price ?? 0).toFixed(1)}`,
      );
    }

    if (labels.length > 0) {
      issues.push({
        kind: 'cpc_or_price_above_max_3d',
        label: `${labels.join(', ')} (за 3Д)`,
      });
    }
  }

  // 3. Маржа с ДРР в среднем за 3Д < 5% (одиночный удачный/неудачный день
  // не ломает картину).
  if (last3.length >= 3) {
    const margins = last3.map((r) => num(r.marg_with_adv)).filter((v): v is number => v != null);

    if (margins.length === last3.length) {
      const avgMarg = margins.reduce((s, v) => s + v, 0) / margins.length;

      if (avgMarg < 0.05) {
        issues.push({
          kind: 'low_marg_after_drr',
          label: `Маржа с ДРР ${pct(avgMarg, 1)} в среднем за 3Д < 5%`,
        });
      }
    }
  }

  // CR карточки = CR корзины × CR заказа. Влияем на компоненты по отдельности,
  // поэтому отдельный critical по CR карточки в веб-версии не считаем.

  // 5. Падение позиции −30% от средней за 3Д, если товар в ТОП-30 кластера
  if (last3.length >= 2) {
    const positions = last3
      .map((r) => num(r.avg_position))
      .filter((v): v is number => v != null && v > 0);

    if (positions.length === last3.length) {
      const avg = positions.reduce((s, v) => s + v, 0) / positions.length;
      const yestPos = num(yest?.avg_position) ?? 0;

      // позиция растёт ВНИЗ — больше число = хуже. avg≤30 значит был в ТОП-30.
      if (avg > 0 && avg <= 30 && yestPos > 0 && yestPos / avg >= 1.3) {
        issues.push({ kind: 'position_drop_30_in_top', label: 'Позиция −30% (был в ТОП-30)' });
      }
    }
  }

  // 6. Высокий невыкуп: (1 − buyout_percent) > 30% все 3 дня.
  if (last3.length >= 3) {
    const nonBuyoutAll = all((r) => {
      const bp = num(r.buyout_percent);

      return bp != null && bp > 0 && 1 - bp > 0.3;
    });

    if (nonBuyoutAll) {
      const yestBuyout = num(yest?.buyout_percent) ?? 0;
      const nonBuyout = yestBuyout > 0 ? 1 - yestBuyout : 0;

      issues.push({
        kind: 'returns_above_10_3d',
        label: `Невыкуп ${pct(nonBuyout, 0)} за 3Д (норма ≤30%)`,
      });
    }
  }

  // 7. Товар в минусе все 3 дня подряд
  if (last3.length >= 3 && all((r) => (num(r.profit_with_adv) ?? 0) < 0)) {
    issues.push({ kind: 'unprofitable_streak', label: 'Убыточный весь период' });
  }

  // 8. Нет продаж 3 дня подряд. Раньше требовали остатки >200 шт, теперь
  // отбор по объёму капитала делает критерий значимости SKU (≥5% оборота
  // или ≥5% капитала) — отдельный порог по штукам не нужен.
  if (last3.length >= 3 && all((r) => (num(r.orders_count) ?? 0) === 0)) {
    issues.push({ kind: 'no_sales_with_stocks', label: 'Нет продаж за 3Д' });
  }

  // 9. ≥2 негативных отзывов — рейтинг упал на ≥0.1 за окно при наличии новых отзывов
  if (last3.length >= 2) {
    const first = num(last3[0].card_rating) ?? 0;
    const last = num(yest?.card_rating) ?? 0;
    const totalValuations = last3.reduce((s, r) => s + (num(r.valuation_count) ?? 0), 0);

    if (first > 0 && last > 0 && first - last >= 0.1 && totalValuations >= 2) {
      issues.push({ kind: 'negative_reviews', label: '≥2 негативных отзыва' });
    }
  }

  // 9.1. Резкое падение CTR в Поиске — последний день ≤ 70% от среднего за 2 предыдущих.
  // (Авто-РК как отдельный канал WB убрал, остался только Поиск в Единой РК.)
  if (last3.length >= 3) {
    const cur = num(yest?.ctr_search) ?? 0;
    const avg =
      last3.slice(0, -1).reduce((s, r) => s + (num(r.ctr_search) ?? 0), 0) / (last3.length - 1);

    if (cur > 0 && avg > 0 && cur / avg <= 0.7) {
      const dropPct = 1 - cur / avg;

      issues.push({
        kind: 'ctr_drop_30_3d',
        label: `CTR в Поиске ${pct(cur, 2)} (−${pct(dropPct, 0)} за день, было ${pct(avg, 2)})`,
      });
    }
  }

  // 9.2. CTR в Поиске ниже −20% от среднерыночного 3 дня подряд.
  // Учитываем минимальный объём кликов (≥30 за 3Д), иначе шум даёт ложные срабатывания.
  if (last3.length >= 3) {
    const subj = ctx.subject;
    const MIN_CLICKS_3D = 30;

    type Ch = { name: string; ctrCol: string; clicksCol: string; subj: number | null };
    const channels: Ch[] = [
      {
        name: 'Поиске',
        ctrCol: 'ctr_search',
        clicksCol: 'clicks_search',
        subj: num(subj?.ctr_search_subject),
      },
    ];

    for (const ch of channels) {
      if (ch.subj == null || ch.subj <= 0) continue;

      const clicks3D = last3.reduce((s, r) => s + (num(r[ch.clicksCol]) ?? 0), 0);

      if (clicks3D < MIN_CLICKS_3D) continue;

      const threshold = ch.subj * 0.8;
      const allBelow = last3.every((r) => {
        const c = num(r[ch.ctrCol]);

        return c != null && c > 0 && c < threshold;
      });

      if (allBelow) {
        const yestCtr = num(yest?.[ch.ctrCol]) ?? 0;
        const gap = 1 - yestCtr / ch.subj;

        issues.push({
          kind: 'ctr_below_subject_half_3d',
          label: `CTR в ${ch.name} ${pct(yestCtr, 2)} (−${pct(gap, 0)} от рынка ${pct(ch.subj, 2)} за 3Д)`,
        });
        break;
      }
    }
  }

  // 10. Резкое падение продаж: сумма за последние 3Д к сумме за предыдущие 3Д.
  // Стабильнее, чем 1Д к 3Д. Требуем минимум 6 продаж за последние 3Д.
  if (days.length >= 6) {
    const prev3 = days.slice(-6, -3);
    const sumOrders = (rows: ChecklistRow[]) =>
      rows.reduce((s, r) => s + (num(r.orders_count) ?? 0), 0);
    const lastSum = sumOrders(last3);
    const prevSum = sumOrders(prev3);

    if (lastSum >= 6 && prevSum > 0 && lastSum / prevSum <= 0.5) {
      const dropPct = 1 - lastSum / prevSum;

      issues.push({
        kind: 'sales_drop_50_vs_avg',
        label: `Продажи ${lastSum} за 3Д (−${pct(dropPct, 0)}, было ${prevSum} за предыдущие 3Д)`,
      });
    }
  }

  // 11. Ключевой размер с остатками < 20: эвристика — есть warning по размерам.
  if (some((r) => Number(num(r.stocks)) < 20 && (num(r.orders_count) ?? 0) > 0)) {
    // Проверяем stocks_sizes JSON — есть ли размер с долей продаж >10% и остатком <20.
    // Без рядов размеров за 7Д — упрощаем до общего сигнала «низкие остатки».
    const sizes = yest?.stocks_sizes;

    if (typeof sizes === 'string' && sizes.includes('"')) {
      try {
        const parsed = JSON.parse(sizes) as Record<string, number>;
        const lowSize = Object.values(parsed).some((v) => v > 0 && v < 20);

        if (lowSize) {
          issues.push({ kind: 'key_size_low_stock', label: 'Ключевой размер < 20 шт' });
        }
      } catch {
        // ignore parse error
      }
    }
  }

  return issues;
}

// Целевые пороги, которых нет в subjects — фиксы.
const TARGET_LOCALIZATION = 0.6;
const TARGET_STOCKS_DAYS = 30;
const STOCKS_OVERSTOCK_DAYS = 60;
const TARGET_KRRR_LOW = 0.2;
const TARGET_KRRR_MID = 0.5;

function describeLocalization(
  yest: Record<string, unknown> | null | undefined,
): { region: string; value: number } | null {
  if (!yest) return null;

  const regions: Array<[string, string]> = [
    ['localization_percent_central', 'Центральный'],
    ['localization_percent_northwest', 'Северо-Западный'],
    ['localization_percent_south_caucasus', 'Южно-Кавказский'],
    ['localization_percent_volga', 'Приволжский'],
    ['localization_percent_ural', 'Уральский'],
    ['localization_percent_fareast', 'Дальневосточный'],
  ];
  let worst: { region: string; value: number } | null = null;

  for (const [field, label] of regions) {
    const v = num(yest[field]);

    if (v != null && v > 0 && v < TARGET_LOCALIZATION && (!worst || v < worst.value)) {
      worst = { region: label, value: v };
    }
  }

  return worst;
}

// Цель должна быть выше текущего. Шаг для маржи: 5% → 10% → 15% → 20% → 25%.
function nextMarginTarget(current: number, baseSteps: number[]): number {
  let next = baseSteps[baseSteps.length - 1];

  for (const t of baseSteps) {
    if (t > current + 1e-6) {
      next = t;
      break;
    }
  }

  // Универсальный кап: за один шаг не закладываем больше +20% от текущего.
  // Применяется только к положительной марже — для убыточных SKU цель остаётся
  // ближайшим положительным шагом (5% / 10% и т.д.), как точка выхода в плюс.
  if (current > 0) {
    return Math.min(next, current * 1.2);
  }

  return next;
}
const MARG_AFTER_STEPS = [0.05, 0.1, 0.15, 0.2, 0.25];
const MARG_BEFORE_STEPS = [0.1, 0.15, 0.2, 0.25, 0.3];

// Рейтинг: округлить до следующего десятого. WB показывает рейтинг с точностью
// до десятых, поэтому 4.79 → 4.80, 4.80 → 4.90, 4.83 → 4.90.
// Cap: не выше subject_rating (если есть) — нереально дотянуть.
function nextRatingTarget(current: number, subjectMax: number | null): number {
  const next = Math.ceil((current + 1e-3) * 10) / 10;

  // Кап по subject: округляем рынок до десятых ВВЕРХ. Если рынок 4.86 — кап 4.9,
  // что не ниже next (4.9). Раньше делали floor — получалось 4.8 (ниже current).
  if (subjectMax != null) {
    const cap = Math.ceil(subjectMax * 10) / 10;

    return Math.min(next, cap);
  }

  return next;
}

// Реалистичная цель по CR (корзины/заказа): максимум +20% от текущего за один
// шаг — больше не вытащить без резкого понижения цены, что уведёт в минус.
// Если рынок выше — кап по +20%, если ниже — берём рынок (есть и такое).
function nextCrTarget(current: number | null, marketMedian: number | null): number | null {
  if (current == null || current <= 0) return marketMedian;

  if (marketMedian == null) return current * 1.2;

  return Math.min(marketMedian, current * 1.2);
}

// Реалистичная целевая позиция кластера. Подъём = текущая позиция × 0.7
// (улучшение на 30% за шаг), но не выше пороговой позиции по тиру частоты.
// Тир определяем по доле от МАКСИМАЛЬНОЙ частоты среди кластеров SKU
// (та же логика, что в Jam-плане — selectJamActionPlan.classifyTier):
//   ВЧ (share > 50% от max) — не подниматься выше ТОП-20 (слишком дорого).
//   СЧ (5–50% от max)        — не выше ТОП-5.
//   НЧ (< 5% от max)         — без ограничений (можно ТОП-1).
function realisticClusterPositionTarget(
  curPos: number,
  frequency: number,
  maxFrequency: number,
): number {
  if (curPos <= 0) return 0;

  const share = maxFrequency > 0 ? frequency / maxFrequency : 0;
  const floor = share > 0.5 ? 20 : share >= 0.05 ? 5 : 1;
  const desired = Math.round(curPos * 0.7);

  return Math.max(desired, floor);
}

// Среднее по последним 3 дням из чек-листа. Используется в целях, где слаг
// меряется за 3Д — чтобы «сейчас» в цели совпадало с условием опасности.
// Дни с нулём (нет данных / РК не работала / нет продаж) исключаем —
// иначе «за 3 дня было 0, 87,1 и 0» даст 29, а должно быть 87,1.
// Fallback на yest, если истории нет.
function avg3D(
  ctx: SkuChecklistContext | null,
  field: string,
  fallback: number | null,
): number | null {
  const days = ctx?.daysSorted ?? [];
  const last3 = days
    .slice(-3)
    .map((r) => toNumber((r as Record<string, unknown>)[field]))
    .filter((v): v is number => v != null && v !== 0);

  if (last3.length === 0) return fallback;

  return last3.reduce((s, v) => s + v, 0) / last3.length;
}

// Цель формулируем ТОЛЬКО с цифрой (target и current). Источник target —
// subjects (медиана подкатегории) или maxValues, плюс фикс-пороги.
// Цель ВСЕГДА выше текущего значения; если выполнена — берём следующий шаг.
// TEMP: перенести на бэк — расчёт цели задачи.
function deriveTaskGoal(
  category: FocusCategory,
  slugs: Set<string>,
  ctx: SkuChecklistContext | null,
  actionId?: string,
  clusterScope?: string | null,
  abc?: AbcCategory,
): string {
  const yest = ctx?.yesterday;
  const subj = ctx?.subject;
  const max = ctx?.maxValues;

  // На сливе цель универсальная: вернуть капитал, остаток в 0.
  if (abc === 'liquidate') {
    const stocks = num(yest?.stocks_total) ?? num(yest?.stocks);
    const stocksRub = num(yest?.all_stocks_rub);
    const stocksStr = stocks != null ? `${Math.round(stocks).toLocaleString('ru-RU')} шт` : null;
    const rubStr = stocksRub != null ? `${Math.round(stocksRub).toLocaleString('ru-RU')} ₽` : null;
    const parts = [stocksStr, rubStr].filter(Boolean).join(' / ');

    return parts
      ? `Освободить капитал, продать остатки в 0 (сейчас ${parts})`
      : 'Освободить капитал, продать остатки в 0';
  }

  if (category === 'profit') {
    const margBefore = num(yest?.marg_without_adv) ?? 0;
    const margAfter = num(yest?.marg_with_adv) ?? 0;
    // Слаги маржи измеряются за 3Д — показываем 3-дневное среднее, чтобы
    // «сейчас» в цели соответствовало условию опасности.
    const margAfter3d = avg3D(ctx, 'marg_with_adv', margAfter) ?? margAfter;
    const margBefore3d = avg3D(ctx, 'marg_without_adv', margBefore) ?? margBefore;

    // price_down при низком % заказов → цель не маржа, а рост объёма продаж
    // (понижая цену, теряем маржу, но получаем приток).
    if (actionId === 'price_down' && slugs.has('order_perc_less_then_market')) {
      const cur = num(yest?.cart_to_order_conversion);
      const tgt = nextCrTarget(cur, num(ctx?.subject?.cart_to_order_subject));

      if (tgt != null) {
        return cur != null
          ? `% Заказов ≥${pct(tgt, 1)} (сейчас ${pct(cur, 1)})`
          : `% Заказов ≥${pct(tgt, 1)}`;
      }

      return 'Объём заказов +20%';
    }

    if (slugs.has('marg_with_adv_less_then_5')) {
      const tgt = nextMarginTarget(margAfter3d, MARG_AFTER_STEPS);

      return `Маржа с ДРР ≥${pct(tgt, 0)} (сейчас за 3Д ${pct(margAfter3d, 1)})`;
    }

    if (
      slugs.has('marg_without_adv_less_then_10') ||
      slugs.has('marg_low_and_orders_below_market')
    ) {
      const tgt = nextMarginTarget(margBefore3d, MARG_BEFORE_STEPS);

      return `Маржа до ДРР ≥${pct(tgt, 0)} (сейчас за 3Д ${pct(margBefore3d, 1)})`;
    }

    // Цели про подъём/снижение цены показываем только если действие == price_up/price_down.
    // Если price_down был перенаправлен на fix_unit_economics (маржа < 20%),
    // то цель должна быть про маржу, не про цену.
    const isPriceAction = actionId === 'price_up' || actionId === 'price_down';

    if (isPriceAction && slugs.has('order_cr_above_market_20_price_up')) return 'Цена до СПП +1–3%';

    if (isPriceAction && slugs.has('spp_grow_10')) return 'Цена до СПП +5–10% (СПП растёт)';

    if (isPriceAction && slugs.has('spp_drop_10')) return 'Цена до СПП −5% (СПП упало)';

    if (isPriceAction && slugs.has('price_before_spp_drop_5')) return 'Цена до СПП к уровню −3Д';

    const tgt = nextMarginTarget(margBefore, MARG_BEFORE_STEPS);

    return `Маржа до ДРР ≥${pct(tgt, 0)} (сейчас ${pct(margBefore, 1)})`;
  }

  if (category === 'stocks') {
    const stocksDays = num(yest?.stocks_enough_for_with_buyout_perc);
    const stocksFmt = stocksDays != null ? `${Math.round(stocksDays)} дн.` : '?';

    if (slugs.has('stocks_for_less_than_7_days') || slugs.has('stocks_for_less_than_14_days')) {
      return `Запас ≥${TARGET_STOCKS_DAYS} дн. (сейчас ${stocksFmt})`;
    }

    if (slugs.has('stocks_enough_for_more_then_60')) {
      return `Запас ≤${STOCKS_OVERSTOCK_DAYS} дн. (сейчас ${stocksFmt})`;
    }

    if (slugs.has('not_enough_particular_stocks_sizes')) {
      return 'Все размеры в наличии';
    }

    const localized = describeLocalization(yest);

    if (localized) {
      return `${localized.region}: локализация ≥${pct(TARGET_LOCALIZATION, 0)} (сейчас ${pct(localized.value, 0)})`;
    }

    if (slugs.has('turnover_up_30_perc')) {
      return `Запас ≥${TARGET_STOCKS_DAYS} дн. (оборот растёт, сейчас ${stocksFmt})`;
    }

    return `Локализация ≥${pct(TARGET_LOCALIZATION, 0)}`;
  }

  if (category === 'traffic') {
    const krrr = num(yest?.krrr);
    const subj = ctx?.subject;

    // CTR ниже среднерыночного → цель CTR. Канал берём из actionId
    // (test_ctr_polki → Полки, test_ctr_poisk → Поиск).
    if ([...slugs].some((s) => s.startsWith('ctr_') && s.endsWith('_less_then_market'))) {
      const isPolki = actionId === 'test_ctr_polki';
      const channelLabel = isPolki ? 'Полки' : 'Поиске';
      const cur = num(isPolki ? yest?.ctr_auto : yest?.ctr_search);
      const tgt = num(isPolki ? subj?.ctr_auto_subject : subj?.ctr_search_subject);

      if (tgt != null && cur != null) {
        return `CTR в ${channelLabel} ≥${pct(tgt, 2)} (сейчас ${pct(cur, 2)})`;
      }

      if (tgt != null) {
        return `CTR в ${channelLabel} ≥${pct(tgt, 2)}`;
      }

      return `CTR в ${channelLabel} ≥ среднерыночного`;
    }

    // Перегруз остатков → цель про оборачиваемость, а не про ДРР.
    if (slugs.has('stocks_enough_for_more_then_60')) {
      const stocksDays = num(yest?.stocks_enough_for_with_buyout_perc);
      const stocksFmt = stocksDays != null ? `${Math.round(stocksDays)} дн.` : '?';

      return `Запас ≤${STOCKS_OVERSTOCK_DAYS} дн. (сейчас ${stocksFmt})`;
    }

    // Низкая маржа после ДРР: цель — поднять маржу (через оптимизацию РК).
    if (slugs.has('marg_with_adv_less_then_5')) {
      const margAfter = num(yest?.marg_with_adv) ?? 0;
      const margAfter3d = avg3D(ctx, 'marg_with_adv', margAfter) ?? margAfter;
      const tgt = nextMarginTarget(margAfter3d, MARG_AFTER_STEPS);

      return `Маржа с ДРР ≥${pct(tgt, 0)} (сейчас за 3Д ${pct(margAfter3d, 1)})`;
    }

    if (slugs.has('krrr_less_than_20') || slugs.has('krrr_less_then_50')) {
      const target = slugs.has('krrr_less_than_20') ? TARGET_KRRR_LOW : TARGET_KRRR_MID;
      const krrr3d = avg3D(ctx, 'krrr', krrr);

      return krrr3d != null
        ? `КРРР ≥${pct(target, 0)} (сейчас за 3Д ${pct(krrr3d, 0)})`
        : `КРРР ≥${pct(target, 0)}`;
    }

    if (slugs.has('exceed_max_drr')) {
      const drr = currentDrr(ctx);
      const maxDrr = num(max?.max_drr);

      // Ставим цель НЕ на сам MAX (это значит «слить всю прибыль»),
      // а с запасом — 70% от MAX, чтобы оставалась маржа.
      if (maxDrr != null) {
        const target = maxDrr * 0.7;

        return `ДРР ≤${pct(target, 1)} (сейчас ${pct(drr, 1)}, MAX ${pct(maxDrr, 1)})`;
      }

      return `ДРР с запасом к MAX (сейчас ${pct(drr, 1)})`;
    }

    if (slugs.has('drr_underutilized')) {
      const maxDrr = num(max?.max_drr);
      const drr = currentDrr(ctx);

      if (maxDrr != null) {
        const target = maxDrr * 0.5;

        return `ДРР до ${pct(target, 1)} (сейчас ${pct(drr, 1)})`;
      }

      return 'ДРР до 50% от MAX';
    }

    if (slugs.has('no_adv')) return 'Запустить РК, КРРР ≥30%';

    if (slugs.has('clicks_drop_more_then_20')) {
      const cur = num(yest?.clicks);

      return cur != null ? `Клики +25% (сейчас ${Math.round(cur)})` : 'Клики +25% к −1Д';
    }

    if ([...slugs].some((s) => s.startsWith('exceed_max_cpc_'))) {
      const clicks = num(yest?.clicks) ?? 0;
      const adv = num(yest?.adv_sum) ?? 0;
      const cpc = clicks > 0 ? adv / clicks : null;
      const maxCpc = num(max?.max_cpc);

      if (cpc != null && maxCpc != null) {
        return `CPC ≤${maxCpc.toFixed(1)} (сейчас ${cpc.toFixed(1)})`;
      }

      return 'CPC ≤MAX';
    }

    if ([...slugs].some((s) => s.endsWith('_exceed_max') && s.startsWith('cart_price_'))) {
      // Слаг «превышение MAX за 3Д» — берём 3-дневное среднее, чтобы цифра
      // в «сейчас» совпадала с условием опасности.
      const cartPrice3d = avg3D(ctx, 'card_price', num(yest?.card_price));
      const maxCart = num(max?.max_cart_price);

      if (cartPrice3d != null && maxCart != null) {
        return `Цена корзины ≤${maxCart.toFixed(1)} (сейчас за 3Д ${cartPrice3d.toFixed(1)})`;
      }

      return 'Цена корзины ≤MAX';
    }

    if ([...slugs].some((s) => s.endsWith('_exceed_max') && s.startsWith('order_price_'))) {
      const orderPrice3d = avg3D(ctx, 'order_price', num(yest?.order_price));
      const maxOrder = num(max?.max_order_price);

      if (orderPrice3d != null && maxOrder != null) {
        return `Цена заказа ≤${maxOrder.toFixed(1)} (сейчас за 3Д ${orderPrice3d.toFixed(1)})`;
      }

      return 'Цена заказа ≤MAX';
    }

    if (slugs.has('cluster_high_cr_potential') && clusterScope) {
      const jam = ctx?.jamByCluster.get(clusterScope) ?? [];
      const latest = jam[jam.length - 1];
      const curPos = latest?.avg_position ?? 0;
      const freq = latest?.frequency ?? 0;
      // Максимальная частота среди всех кластеров SKU — основа тиринга.
      let maxFreq = 0;

      if (ctx) {
        for (const series of ctx.jamByCluster.values()) {
          const last = series[series.length - 1];

          if (last?.frequency != null && last.frequency > maxFreq) maxFreq = last.frequency;
        }
      }

      if (curPos > 0 && freq > 0) {
        const tgt = realisticClusterPositionTarget(curPos, freq, maxFreq);

        return `Зафиксировать кластер «${clusterScope}», поднять позицию ≤${tgt} (сейчас ${curPos})`;
      }

      return `Зафиксировать кластер «${clusterScope}» (Ручная РК Поиск)`;
    }

    if ([...slugs].some((s) => s.startsWith('avg_pos_cluster_'))) {
      // Извлекаем номер кластера из slug avg_pos_cluster_N_drop_30
      const clusterSlug = [...slugs].find((s) => s.startsWith('avg_pos_cluster_'));
      const clusterMatch = clusterSlug?.match(/avg_pos_cluster_(\d+)_drop/);
      const clusterIdx = clusterMatch?.[1] ? Number(clusterMatch[1]) : null;
      // Имя кластера из топа по частоте (rank = номер кластера).
      const clusterEntry = clusterIdx ? ctx?.topClusters.find((c) => c.rank === clusterIdx) : null;
      const clusterLabel = clusterEntry
        ? `по кластеру «${clusterEntry.cluster_text}»`
        : clusterIdx
          ? `по кластеру №${clusterIdx}`
          : 'по кластеру';
      // Средняя позиция за предыдущие дни — это «было».
      // Меньшая позиция = выше товар в выдаче (1 = первое место).
      const days = ctx?.daysSorted ?? [];
      const last3 = days.slice(-3);
      const prev = last3.slice(0, -1);
      const prevPositions = prev
        .map((r) => num(r.avg_position))
        .filter((v): v is number => v != null && v > 0);
      const prevAvg = prevPositions.length
        ? prevPositions.reduce((s, v) => s + v, 0) / prevPositions.length
        : null;
      const curPos = num(yest?.avg_position);
      const target = prevAvg != null ? `≤${Math.round(prevAvg)}` : 'к уровню −3Д';
      const curLabel =
        curPos != null && curPos > 0 ? `сейчас ${Math.round(curPos)}` : 'сейчас вне выдачи';

      return `Вернуть позицию ${clusterLabel} ${target} (${curLabel})`;
    }

    if (slugs.has('position_drop_sharp_3d')) {
      const days = ctx?.daysSorted ?? [];
      const last3 = days.slice(-3);
      const prev = last3.slice(0, -1);
      const prevPositions = prev
        .map((r) => num(r.avg_position))
        .filter((v): v is number => v != null && v > 0);
      const prevAvg = prevPositions.length
        ? prevPositions.reduce((s, v) => s + v, 0) / prevPositions.length
        : null;
      const curPos = num(yest?.avg_position);
      const target = prevAvg != null ? `≤${Math.round(prevAvg)}` : 'к уровню −3Д';
      const curLabel =
        curPos != null && curPos > 0 ? `сейчас ${Math.round(curPos)}` : 'сейчас вне выдачи';

      return `Вернуть среднюю позицию ${target} (${curLabel})`;
    }

    if (slugs.has('traffic_source_imbalance')) return 'Соотношение Поиск ↔ Полки 50:50';

    if ([...slugs].some((s) => s.startsWith('duplicate_rk_'))) {
      return 'Закрыть дубль РК (Единая ↔ Ручная)';
    }

    if ([...slugs].some((s) => s.startsWith('cart_price_') && s.endsWith('_50'))) {
      return 'Цена корзины Поиск = Полки ±10%';
    }

    if (slugs.has('no_entry_points_14d')) return 'Загрузить точки входа за 14Д';

    if (slugs.has('external_traf_more_then_5')) return 'Внести расходы внешнего трафика 7Д';

    // Падение CR карточки/корзины в трафик-задаче (через optimize_clusters):
    // цель — поднять CR до медианы подкатегории.
    if (slugs.has('card_cr_less_then_market')) {
      const cur = num(yest?.click_to_order_conversion);
      const tgt = num(subj?.click_to_order_subject);

      if (tgt != null && cur != null) {
        return `CR карточки ≥${pct(tgt, 1)} (сейчас ${pct(cur, 1)})`;
      }
    }

    if (slugs.has('cart_perc_less_then_market')) {
      const cur = num(yest?.add_to_cart_conversion);
      const tgt = nextCrTarget(cur, num(subj?.click_to_cart_subject));

      if (tgt != null && cur != null) {
        return `CR в корзину ≥${pct(tgt, 1)} (сейчас ${pct(cur, 1)})`;
      }
    }

    // Дефолтная цель — конкретный ДРР с запасом 30% от MAX.
    const drr = currentDrr(ctx);
    const maxDrr = num(max?.max_drr);

    if (maxDrr != null) {
      const target = maxDrr * 0.7;

      return `ДРР ≤${pct(target, 1)} (сейчас ${pct(drr, 1)}, MAX ${pct(maxDrr, 1)})`;
    }

    return `ДРР с запасом 30% от MAX${drr > 0 ? ` (сейчас ${pct(drr, 1)})` : ''}`;
  }

  if (category === 'conversions') {
    // Перекрытие негатива — цель про последние отзывы, не CR карточки.
    if (actionId === 'negative') {
      return 'Крайние 5 отзывов без негатива';
    }

    if (slugs.has('rating_less_then_market')) {
      const cur = num(yest?.card_rating);
      const subjRating = num(subj?.card_rating_subject);

      if (cur != null) {
        const tgt = nextRatingTarget(cur, subjRating);

        return `Рейтинг ≥${tgt.toFixed(1)} (сейчас ${cur.toFixed(2)})`;
      }

      return 'Рейтинг ≥4.8';
    }

    if (slugs.has('rating_drop_by_01')) {
      const cur = num(yest?.card_rating);

      if (cur != null) {
        const tgt = Math.floor(cur * 10) / 10;

        return `Удержать рейтинг ≥${tgt.toFixed(1)} (сейчас ${cur.toFixed(2)})`;
      }

      return 'Не уронить рейтинг';
    }

    if (slugs.has('cart_perc_less_then_market')) {
      const cur = num(yest?.add_to_cart_conversion);
      const tgt = nextCrTarget(cur, num(subj?.click_to_cart_subject));

      if (tgt != null) {
        return cur != null
          ? `CR в корзину ≥${pct(tgt, 1)} (сейчас ${pct(cur, 1)})`
          : `CR в корзину ≥${pct(tgt, 1)}`;
      }

      return 'CR в корзину ≥18%';
    }

    if (slugs.has('card_cr_less_then_market')) {
      const cur = num(yest?.click_to_order_conversion);
      const tgt = num(subj?.click_to_order_subject);

      if (tgt != null) {
        return cur != null
          ? `CR карточки ≥${pct(tgt, 1)} (сейчас ${pct(cur, 1)})`
          : `CR карточки ≥${pct(tgt, 1)}`;
      }

      return 'CR карточки ≥5%';
    }

    if (slugs.has('card_cr_drop_20_bad_traf') || slugs.has('card_cr_drop_20_external_traf')) {
      const cur = num(yest?.click_to_order_conversion);

      if (cur != null) {
        return `CR карточки ≥${pct(cur * 1.2, 1)} (сейчас ${pct(cur, 1)})`;
      }

      return 'CR карточки +20% к текущей';
    }

    if (slugs.has('order_perc_less_then_market')) {
      const cur = num(yest?.cart_to_order_conversion);
      const tgt = nextCrTarget(cur, num(subj?.cart_to_order_subject));

      if (tgt != null) {
        return cur != null
          ? `CR из корзины ≥${pct(tgt, 1)} (сейчас ${pct(cur, 1)})`
          : `CR из корзины ≥${pct(tgt, 1)}`;
      }

      return 'CR из корзины ≥40%';
    }

    if ([...slugs].some((s) => s.startsWith('ctr_'))) {
      const isSearch = [...slugs].some((s) => s.includes('search'));
      const cur = num(isSearch ? yest?.ctr_search : yest?.ctr_auto);
      const tgt = num(isSearch ? subj?.ctr_search_subject : subj?.ctr_auto_subject);

      if (tgt != null) {
        return cur != null ? `CTR ≥${pct(tgt, 1)} (сейчас ${pct(cur, 1)})` : `CTR ≥${pct(tgt, 1)}`;
      }

      return 'CTR ≥среднерыночного';
    }

    return 'CR карточки ≥среднерыночного';
  }

  return 'Уточнить задачу';
}

// Семантика фона строки = намерение действия:
// 🟢 growth — что-то ПОДНЯТЬ (бюджет, CPM, цену вверх)
// 🔴 pause — что-то СНИЗИТЬ / оптимизировать / ужать (ставку, кластеры, цену вниз)
// 🔵 supply — поставка/локализация
// 🟡 conversion — работа с конверсией/контентом/рейтингом
// ⚪ neutral — всё прочее
function deriveTint(category: FocusCategory, actionId: string): TaskTint {
  if (category === 'stocks') return 'supply';

  if (category === 'conversions') return 'conversion';

  if (category === 'traffic') {
    // Тест CTR — про визуал карточки (главное фото / слайды), по сути это работа
    // с конверсией показ→клик, поэтому фон жёлтый как у задач Конверсий.
    if (actionId === 'test_ctr_poisk' || actionId === 'test_ctr_polki') return 'conversion';

    // «Поднять» / «зафиксировать кластер» → зелёный.
    if (
      actionId === 'increase_adv_budget_poisk' ||
      actionId === 'increase_adv_budget_polki' ||
      actionId === 'increase_cpm_poisk' ||
      actionId === 'increase_cpm_polki' ||
      actionId === 'fix_cluster'
    ) {
      return 'growth';
    }

    // Всё остальное в трафике (снизить/оптимизировать/пауза/аудит) → красный.
    return 'pause';
  }

  if (category === 'profit') {
    if (actionId === 'price_up') return 'growth';

    // price_down режет маржу ради объёма; fix_unit_economics — разбор затрат.
    if (actionId === 'fix_unit_economics' || actionId === 'price_down') return 'pause';

    return 'neutral';
  }

  return 'neutral';
}

// === Per-slug потенциал ===
//
// Принцип (по описанию заказчика): потенциал = Δ маржи_с_ДРР после применения механики.
// Цель — количественная (current → target). Механика — как изменение метрики переходит
// в изменение прибыли. Берём `revenue × Δ% × соответствующая_маржа`.
//
// Маржа без ДРР (`marg_without_adv`) применяется когда инкремент НЕ требует доп. рекламных
// затрат (рост CR, рост CTR на тех же кликах, поставка в регион).
// Маржа с ДРР (`marg_with_adv`) — когда добавляются и продажи, и реклама (рост бюджета).
// Прямые ad-savings (revenue × Δ ДРР, или Δ CPC × clicks) идут полным рублём в маржу.
function safeRatioUplift(current: number | null, target: number | null): number | null {
  if (current == null || target == null || current <= 0 || target <= current) return null;

  return target / current - 1;
}

// TEMP: перенести на бэк — расчёт потенциала по слагу.
function perSlugPotential(
  slug: string,
  ctx: SkuChecklistContext | null,
  dailyRevenue: number,
): number | null {
  if (dailyRevenue <= 0 || !ctx) return null;

  const yest = ctx.yesterday;
  const subj = ctx.subject;
  const max = ctx.maxValues;
  const margBefore = num(yest?.marg_without_adv) ?? 0;
  const margAfter = num(yest?.marg_with_adv) ?? 0;
  // Если маржа отрицательная — рост объёмов прибыли не даст. Сначала юнит-эконом.
  // Используем фактическую маржу без floor; если маржа ≤0 — потенциал ≈0.
  const margBeforePos = margBefore > 0 ? margBefore : 0;
  const margAfterPos = margAfter > 0 ? margAfter : 0;

  // === КОНВЕРСИИ === — рост CR карточки/корзины. Инкремент заказов на тех же показах.
  // Δrevenue × marg_without_adv (доп. реклама не нужна, кампании те же)
  if (
    slug === 'card_cr_less_then_market' ||
    slug === 'card_cr_drop_20_bad_traf' ||
    slug === 'card_cr_drop_20_external_traf'
  ) {
    const cur = num(yest?.click_to_order_conversion);
    let tgt = num(subj?.click_to_order_subject);

    // для drop_20 — цель вернуть к +20%
    if (slug.includes('drop_20') && cur != null) tgt = cur * 1.2;

    const uplift = safeRatioUplift(cur, tgt) ?? 0.15;

    return dailyRevenue * uplift * margBeforePos;
  }

  if (slug === 'cart_perc_less_then_market') {
    const cur = num(yest?.add_to_cart_conversion);
    const tgt = nextCrTarget(cur, num(subj?.click_to_cart_subject));
    // CR-цель уже капнута на +20% от текущего: реалистично за один шаг.
    const uplift = safeRatioUplift(cur, tgt) ?? 0.1;

    return dailyRevenue * uplift * margBeforePos;
  }

  if (slug === 'order_perc_less_then_market') {
    const cur = num(yest?.cart_to_order_conversion);
    const tgt = nextCrTarget(cur, num(subj?.cart_to_order_subject));
    const uplift = safeRatioUplift(cur, tgt) ?? 0.1;

    return dailyRevenue * uplift * margBeforePos;
  }

  // === CTR-улучшение === — больше кликов на том же показе. Затем → заказы.
  // Действие test_ctr (главное фото / первый слайд). Канал = slug:
  //   ctr_ark_* → Полки (ctr_auto), ctr_prk_*/ctr_search_* → Поиск (ctr_search).
  // Реалистичный uplift капируем +20% от текущего (одношаговое улучшение
  // визуала). Прирост: Δrevenue × marg_без_ДРР (РР остаются те же).
  if (slug.startsWith('ctr_') && slug.endsWith('_less_then_market')) {
    const isPolki = slug.startsWith('ctr_ark_');
    const cur = num(isPolki ? yest?.ctr_auto : yest?.ctr_search);
    const market = num(isPolki ? subj?.ctr_auto_subject : subj?.ctr_search_subject);
    const tgt = nextCrTarget(cur, market);
    const uplift = safeRatioUplift(cur, tgt) ?? 0.1;

    return dailyRevenue * uplift * margBeforePos;
  }

  // === Рейтинг === — рост рейтинга → CR ↑. Минимум 8% (поток новых отзывов
  // через баллы за отзывы сам по себе даёт социальное доказательство и больше CR).
  // Плюс +8% на каждые +0.1 пункта рейтинга к таргету.
  if (slug === 'rating_less_then_market' || slug === 'rating_drop_by_01') {
    const cur = num(yest?.card_rating);
    const tgt = num(subj?.card_rating_subject);
    let uplift = 0.08;

    if (cur != null && tgt != null && tgt > cur) {
      uplift = Math.max(uplift, ((tgt - cur) / 0.1) * 0.08);
    }

    return dailyRevenue * uplift * margBeforePos;
  }

  // === ЛОКАЛИЗАЦИЯ === —
  // Если регион уже работает (orders>0, loc<60%): прирост ≈ (target_loc - cur_loc) ×
  // выручка_региона × marg_without_adv (без доп. рекламы).
  // Если регион не открыт (orders=0): открытие даёт ~10% к общему объёму × marg_without_adv.
  if (slug.startsWith('localization_')) {
    const region = slug.replace('localization_', '');
    const totalKey = `orders_count_total_${region}`;
    const locKey = `localization_percent_${region}`;
    const allTotalKeys = [
      'orders_count_total_central',
      'orders_count_total_northwest',
      'orders_count_total_south_caucasus',
      'orders_count_total_volga',
      'orders_count_total_ural',
      'orders_count_total_fareast',
    ];
    const regionOrders = num(yest?.[totalKey]) ?? 0;
    const allOrders = allTotalKeys.reduce((s, k) => s + (num(yest?.[k]) ?? 0), 0);

    if (regionOrders <= 0 || allOrders <= 0) {
      // открытие закрытого ФО — оценка +10% выручки
      return dailyRevenue * 0.1 * margBeforePos;
    }

    const regionShare = regionOrders / allOrders;
    const curLoc = num(yest?.[locKey]) ?? 0;
    const gap = Math.max(TARGET_LOCALIZATION - curLoc, 0);

    if (gap === 0) return null;

    // прирост региона ∝ gap (доходим до 60% по локализации → больше заказов в регионе)
    const regionRevenue = dailyRevenue * regionShare;

    return regionRevenue * gap * margBeforePos;
  }

  // === ОСТАТКИ ИСЧЕРПАНЫ === — без поставки потеряем дневной заработок (margin × revenue × N дней)
  // Возвращаем дневной потенциал — то что НЕ потеряем при поставке
  if (slug === 'stocks_for_less_than_7_days' || slug === 'stocks_for_less_than_14_days') {
    return dailyRevenue * margAfterPos;
  }

  if (slug === 'not_enough_particular_stocks_sizes' || slug === 'turnover_up_30_perc') {
    return dailyRevenue * 0.1 * margAfterPos;
  }

  if (slug === 'stocks_enough_for_more_then_60') {
    // overstock — экономия на хранении, ~2% revenue
    return dailyRevenue * 0.02;
  }

  // === ПРЕВЫШЕНИЕ MAX РЕКЛАМНЫХ ПОРОГОВ === — ad savings = (current - max) × volume
  if (slug === 'exceed_max_drr') {
    const drr = currentDrr(ctx);
    const maxDrr = num(max?.max_drr);

    if (drr > 0 && maxDrr != null) {
      return dailyRevenue * Math.max(drr - maxDrr, 0.05);
    }

    return dailyRevenue * 0.05;
  }

  if (
    slug.startsWith('exceed_max_cpc_') ||
    slug.includes('cpc_polki_exceed_max') ||
    slug === 'cpc_cpc_exceed_max'
  ) {
    // СPC выше MAX → снижение ставки сэкономит = (cpc_now - max_cpc) × clicks.
    // Считаем взвешенный CPC по всем РК: adv_sum / clicks (а не cpc_search,
    // т.к. он покрывает только старую Ручную Поиск с малым числом кликов).
    const clicks = num(yest?.clicks) ?? 0;
    const adv = num(yest?.adv_sum) ?? 0;
    const cpc = clicks > 0 ? adv / clicks : 0;
    const maxCpc = num(max?.max_cpc) ?? 0;

    if (cpc > maxCpc && maxCpc > 0 && clicks > 0) {
      return (cpc - maxCpc) * clicks;
    }

    return dailyRevenue * 0.05;
  }

  if (slug === 'cart_price_polki_tv_exceed_max' || slug === 'cart_price_search_tv_exceed_max') {
    return dailyRevenue * 0.05; // ad savings approx
  }

  if (
    slug === 'order_price_polki_tv_exceed_max' ||
    slug === 'order_price_search_tv_exceed_max' ||
    slug === 'exceed_max_order_price'
  ) {
    return dailyRevenue * 0.05;
  }

  // === МАРЖА ПЕРЕД ДРР НИЗКАЯ === — поднять цену → прямой рост маржи на Δ
  if (slug === 'marg_without_adv_less_then_10') {
    const target = 0.1;

    if (margBefore < target) return dailyRevenue * (target - margBefore);

    return dailyRevenue * 0.03;
  }

  if (slug === 'marg_with_adv_less_then_5') {
    const target = 0.05;

    if (margAfter < target) return dailyRevenue * (target - margAfter);

    return dailyRevenue * 0.03;
  }

  if (slug === 'marg_low_and_orders_below_market' || slug === 'marg_without_adv_drop_absolute') {
    return dailyRevenue * 0.05;
  }

  // === КРРР ===
  if (slug === 'krrr_less_than_20') return dailyRevenue * 0.1;

  if (slug === 'krrr_less_then_50') return dailyRevenue * 0.05;

  // === ДРР НЕДОИСПОЛЬЗОВАН === — раскачать РК = +20% выручки × marg_with_adv
  if (slug === 'drr_underutilized' || slug === 'no_adv') {
    return dailyRevenue * 0.2 * margAfterPos;
  }

  // === ПРОСАДКИ ТРАФИКА ===
  if (slug === 'clicks_drop_more_then_20') {
    return dailyRevenue * 0.15 * margBeforePos;
  }

  if (slug.startsWith('avg_pos_cluster_') && slug.endsWith('_drop_30')) {
    return dailyRevenue * 0.1 * margBeforePos;
  }

  // Перспективный кластер: фиксация в ТОП-10 одного кластера обычно даёт
  // ~10% прирост кликов на уровне SKU (кластер 5-15% от текущих кликов ×
  // x2-3 локально). Но CPM на нём растёт пропорционально, а значит и РР
  // растёт по квадратичной формуле: extraAd = baseAd × ((1+f)² − 1).
  if (slug === 'cluster_high_cr_potential') {
    const yest = ctx?.yesterday;

    if (!yest) return null;

    const baseClicks = num(yest.clicks) ?? 0;
    const baseAd = num(yest.adv_sum) ?? 0;

    if (baseClicks <= 0) return null;

    const f = 0.1;
    const margBeforeAdv = num(yest.marg_without_adv) ?? margBeforePos;
    const grossExtra = dailyRevenue * f * margBeforeAdv;
    const extraAd = quadraticAdUplift(baseAd, f);
    const net = grossExtra - extraAd;

    return net > 0 ? net : null;
  }

  if (slug === 'position_drop_sharp_3d') {
    return dailyRevenue * 0.1 * margBeforePos;
  }

  // === ЦЕНА (SPP / vendor) ===
  if (slug === 'spp_grow_10') return dailyRevenue * 0.05; // можно поднять цену +5% не теряя продаж

  if (slug === 'spp_drop_10') return dailyRevenue * 0.05; // компенсация потери прибыли

  if (slug === 'price_before_spp_drop_5') return dailyRevenue * 0.04;

  if (slug === 'order_cr_above_market_20_price_up') return dailyRevenue * 0.02;

  // === Цена корзины Поиск ↔ Полки несоответствие ===
  if (slug.endsWith('_cheaper_search_50') || slug.endsWith('_cheaper_polki_50')) {
    return dailyRevenue * 0.05 * margBeforePos;
  }

  // === Перебалансировка трафика, дубли РК ===
  if (slug === 'traffic_source_imbalance') return dailyRevenue * 0.07 * margBeforePos;

  // Дубль РК — санитарная задача без прироста прибыли (просто выключаем одну
  // из параллельных РК, чтобы не сжигать бюджет дважды).
  if (slug.startsWith('duplicate_rk_')) return null;

  // === Технические/наблюдения — небольшой attribution effect ===
  if (slug === 'no_entry_points_14d' || slug === 'external_traf_more_then_5') {
    return dailyRevenue * 0.03 * margBeforePos;
  }

  if (slug === 'returns_spike_3pct_3d') return dailyRevenue * 0.05;

  if (slug === 'logistics_grow_20pct_3d') return dailyRevenue * 0.02;

  if (slug === 'storage_cost_grow_50pct_3d') return dailyRevenue * 0.02;

  if (slug === 'discounted_price_grow_more_then_5') return dailyRevenue * 0.02;

  if (slug.startsWith('cpc_') && slug.endsWith('_grow_without_traffic_growth')) {
    return dailyRevenue * 0.05;
  }

  if (slug.startsWith('exceed_max_cpc_') && slug.endsWith('_obs')) {
    return dailyRevenue * 0.03;
  }

  return null;
}

// Потенциал «оптимизировать кластеры в Джем» через воронку:
// gap_open_card × CR_на_заказ × buyout_pct × средняя_цена_заказа × marg_with_adv.
// Учитывает «реалистичный» потолок per cluster (широкие 10%, средние 30%, узкие 70%) —
// не пытается охватить весь кластер «трусы», где упрёшься в MAX.
// Доля теоретического gap, которую считаем достижимой за ближайший период
// (gap = «если занять tier-target во всех кластерах», физически невозможно).
const CLUSTER_GAP_REALISTIC_FACTOR = 0.3;
// Максимальный прирост кликов через CPM/бюджет за период: дальше нужны
// контент-апдейты/новые кластеры, чего CPM не даёт. 30% — практический потолок.
const MAX_CLICK_GROWTH_FROM_ADS = 0.3;

// Принципиальное соотношение: чтобы поднять клики на (1+f), нужно поднять
// CPM на (1+f) (платим за позицию). Тогда new_ad_spend = base × clicks×(1+f) ×
// cpc×(1+f) = base_ad × (1+f)². Доп. затраты = base × ((1+f)² − 1) = (2f+f²).
function quadraticAdUplift(baseAdSpend: number, growthFactor: number): number {
  return baseAdSpend * (2 * growthFactor + growthFactor * growthFactor);
}

// TEMP: перенести на бэк — расчёт потенциала по кластерам.
function clusterCoveragePotential(ctx: SkuChecklistContext | null): number | null {
  const cov = ctx?.clusterCoverage;
  const yest = ctx?.yesterday;

  if (!cov || !yest) return null;

  const gap = cov.gap_open_card;

  if (gap <= 0) return null;

  const clickToOrder = num(yest.click_to_order_conversion) ?? 0;
  const buyoutPct = num(yest.buyout_percent) ?? 0;
  const avgPrice = num(yest.avg_price) ?? num(yest.order_price) ?? 0;
  // Маржа до ДРР — потому что доп. рекламные расходы вычитаем явно ниже.
  const margBeforeAdv = num(yest.marg_without_adv) ?? num(yest.marg_with_adv) ?? 0;

  if (clickToOrder <= 0 || buyoutPct <= 0 || avgPrice <= 0 || margBeforeAdv <= 0) return null;

  const baseClicks = num(yest.clicks) ?? 0;
  const baseAdvSum = num(yest.adv_sum) ?? 0;

  if (baseClicks <= 0) return null;

  // Желаемое: 30% от теоретического gap. Реально: не больше +30% от базы
  // (выше CPM/бюджет не вытянут — нужны контент/гео/новые кластеры).
  const desiredExtra = gap * CLUSTER_GAP_REALISTIC_FACTOR;
  const maxExtraByGrowth = baseClicks * MAX_CLICK_GROWTH_FROM_ADS;
  const extraClicks = Math.min(desiredExtra, maxExtraByGrowth);
  const growthFactor = extraClicks / baseClicks;

  const extraOrders = extraClicks * clickToOrder;
  const extraBuyouts = extraOrders * buyoutPct;
  const extraRevenue = extraBuyouts * avgPrice;
  const extraGrossProfit = extraRevenue * margBeforeAdv;
  // Затратная часть: при росте кликов на f и CPM на f, РР растёт на (2f+f²).
  const extraAdSpend = quadraticAdUplift(baseAdvSum, growthFactor);
  const net = extraGrossProfit - extraAdSpend;

  return net > 0 ? net : null;
}

// price_down: реалистичный сценарий — снижение цены до СПП на 10% × CR из
// корзины +20% (кап через nextCrTarget). Прирост выручки = (1+Δq)(1+Δp)−1.
// Маржу% считаем неизменной (СПП компенсирует часть, поставщик/себестоимость
// может срезаться), РР неизменны → Δ profit = Δ revenue × marg_до_ДРР.
const PRICE_DOWN_DROP = -0.1;

// TEMP: перенести на бэк — расчёт потенциала price_down.
function priceDownPotential(ctx: SkuChecklistContext | null, dailyRevenue: number): number | null {
  const yest = ctx?.yesterday;

  if (!yest || dailyRevenue <= 0) return null;

  const cur = num(yest.cart_to_order_conversion);

  if (cur == null || cur <= 0) return null;

  const tgt = nextCrTarget(cur, num(ctx?.subject?.cart_to_order_subject));

  if (tgt == null || tgt <= cur) return null;

  const qLift = tgt / cur - 1;
  const revRatio = (1 + qLift) * (1 + PRICE_DOWN_DROP) - 1;

  if (revRatio <= 0) return null;

  const margBefore = num(yest.marg_without_adv) ?? num(yest.marg_with_adv) ?? 0;

  if (margBefore <= 0) return null;

  return dailyRevenue * revRatio * margBefore;
}

// TEMP: перенести на бэк — расчёт потенциала прибыли.
function deriveTaskPotential(
  _category: FocusCategory,
  actionId: string,
  slugs: Set<string>,
  ctx: SkuChecklistContext | null,
  monthlyBuyouts30d: number,
): number | null {
  const dailyRevenue = avgDailyRevenue(ctx, monthlyBuyouts30d);

  if (dailyRevenue <= 0) return null;

  // Action-level override: для optimize_clusters берём расчёт через воронку
  // (gap × CR × buyout × price × marg) — он учитывает «реалистичный» потолок
  // покрытия per cluster и связан с реальной частотой кластеров SKU.
  let actionOverride: number | null = null;

  if (actionId === 'optimize_clusters') {
    actionOverride = clusterCoveragePotential(ctx);
  }

  // price_down: цена -10% × CR из корзины +20% (cap nextCrTarget) даёт прирост
  // выручки (1+Δq)(1+Δp)−1 ≈ +8% при максимальном CR uplift, минус если CR
  // и так близок к рынку. РР не меняется. Δ profit = Δ revenue × marg_до_ДРР.
  if (actionId === 'price_down') {
    actionOverride = priceDownPotential(ctx, dailyRevenue);
  }

  // Регионы локализации можно складывать (разные ФО — независимые потоки).
  // Остальные slug'и описывают одну воронку — берём max, чтобы не дублировать прирост.
  let locSum = 0;
  let bestOther: number | null = null;

  for (const slug of slugs) {
    const v = perSlugPotential(slug, ctx, dailyRevenue);

    if (v == null) continue;

    if (slug.startsWith('localization_')) {
      locSum += v;
    } else if (bestOther == null || v > bestOther) {
      bestOther = v;
    }
  }

  const slugBased = (bestOther ?? 0) + locSum;
  const result = Math.max(slugBased, actionOverride ?? 0);

  return result > 0 ? result : null;
}

interface Bucket {
  nmId: number;
  productTitle: string | null;
  vendorCode: string | null;
  actionId: string;
  actionDescription: string;
  // Конкретный кластер, к которому относится bucket (для cluster-scoped задач
  // типа fix_cluster). Один SKU может иметь несколько fix_cluster задач — по
  // одной на каждый перспективный/проседающий кластер.
  clusterScope: string | null;
  warnings: ContributingWarning[];
  buyouts30d: number | null;
  stocksRub: number | null;
  stocksUnits: number | null;
  profitYesterday: number | null;
  marginYesterday: number | null;
  ctx: SkuChecklistContext | null;
}

// Warning считается «устаревшим», если метрика на yest уже не хуже рынка.
// Бэк смотрит на 7Д окно (или другое), и warning может оставаться в базе,
// хотя в последний день метрика уже выправилась — таких показывать не нужно.
// TEMP: перенести на бэк — stale-фильтр опасностей.
function isWarningStale(slug: string, ctx: SkuChecklistContext | null): boolean {
  // Общая «средняя позиция упала >50» избыточна: per-cluster slug
  // (avg_pos_cluster_N_drop_30) уже даёт детализацию с конкретным кластером.
  if (slug === 'position_drop_sharp_3d') return true;

  // CR карточки = CR корзины × CR заказа. Влияем на компоненты отдельно через
  // cart_perc_* и order_perc_*, поэтому CR карточки в веб-версии не показываем.
  if (
    slug === 'card_cr_less_then_market' ||
    slug === 'card_cr_drop_20_bad_traf' ||
    slug === 'card_cr_drop_20_external_traf'
  ) {
    return true;
  }

  if (!ctx?.yesterday) return false;

  const yest = ctx.yesterday;
  const subj = ctx.subject;
  const num = (v: unknown) => toNumber(v);

  // ctr_prk_*_less_then_market (Ручная/Единая ставка в Поиске) полностью
  // покрываются синтезом ctr_search_less_then_market: если cur < market —
  // синтез даёт более информативный текст; если cur ≥ market — задача
  // фактически выполнена и слаг устарел («ниже рынка за 3Д» опирается на
  // 3-дневное среднее, но раз сегодня уже выше — действовать не нужно).
  if (slug === 'ctr_prk_manual_less_then_market' || slug === 'ctr_prk_single_less_then_market') {
    const cur = num(yest.ctr_search);
    const market = num(subj?.ctr_search_subject);

    if (cur != null && market != null) return true;
  }

  // ctr_ark_*_less_then_market (CTR Полки) — без синтеза, но всё равно
  // устарел, если на yest CTR Полки уже не ниже рынка.
  if (slug === 'ctr_ark_single_less_then_market' || slug === 'ctr_ark_manual_less_then_market') {
    const cur = num(yest.ctr_auto);
    const market = num(subj?.ctr_auto_subject);

    return cur != null && market != null && cur >= market;
  }

  if (slug === 'cart_perc_less_then_market') {
    const cur = num(yest.add_to_cart_conversion);
    const market = num(subj?.click_to_cart_subject);

    return cur != null && market != null && cur >= market;
  }

  if (slug === 'card_cr_less_then_market') {
    const cur = num(yest.click_to_order_conversion);
    const market = num(subj?.click_to_order_subject);

    return cur != null && market != null && cur >= market;
  }

  if (slug === 'order_perc_less_then_market') {
    const cur = num(yest.cart_to_order_conversion);
    const market = num(subj?.cart_to_order_subject);

    return cur != null && market != null && cur >= market;
  }

  if (slug === 'rating_less_then_market') {
    const cur = num(yest.card_rating);
    const market = num(subj?.card_rating_subject);

    return cur != null && market != null && cur >= market;
  }

  if (slug === 'ctr_search_less_then_market') {
    const cur = num(yest.ctr_search);
    const market = num(subj?.ctr_search_subject);

    return cur != null && market != null && cur >= market;
  }

  // 3-дневные слаги: если по 3-дневному среднему (без нулей) условие
  // больше не выполняется — опасность устарела, прячем bucket.
  if (slug === 'krrr_less_than_20') {
    const cur = avg3D(ctx, 'krrr', num(yest.krrr));

    return cur != null && cur >= 0.2;
  }

  if (slug === 'krrr_less_then_50') {
    const cur = avg3D(ctx, 'krrr', num(yest.krrr));

    return cur != null && cur >= 0.5;
  }

  if (slug === 'marg_with_adv_less_then_5') {
    const cur = avg3D(ctx, 'marg_with_adv', num(yest.marg_with_adv));

    return cur != null && cur >= 0.05;
  }

  if (slug === 'marg_without_adv_less_then_10') {
    const cur = avg3D(ctx, 'marg_without_adv', num(yest.marg_without_adv));

    return cur != null && cur >= 0.1;
  }

  if (slug.startsWith('cart_price_') && slug.endsWith('_exceed_max')) {
    const cur = avg3D(ctx, 'card_price', num(yest.card_price));
    const max = num(ctx.maxValues?.max_cart_price);

    return cur != null && max != null && cur <= max;
  }

  if (slug.startsWith('order_price_') && slug.endsWith('_exceed_max')) {
    const cur = avg3D(ctx, 'order_price', num(yest.order_price));
    const max = num(ctx.maxValues?.max_order_price);

    return cur != null && max != null && cur <= max;
  }

  return false;
}

// Бэк присылает problem текстом без конкретных цифр («Ниже среднерыночных за 7Д»).
// Дописываем фактическое значение SKU и медиану по subject, чтобы менеджер видел разрыв.
function enrichWarningProblem(
  slug: string,
  baseProblem: string,
  ctx: SkuChecklistContext | null,
): string {
  if (!ctx?.yesterday) return baseProblem;

  // drr_underutilized: заменяем {utilization_perc} на фактический процент
  // использования ДРР относительно MAX_ДРР, плюс убираем повторяющийся префикс
  // «ДРР» — индикатор слева уже показывает «ДРР».
  if (slug === 'drr_underutilized') {
    const drr = currentDrr(ctx);
    const maxDrr = toNumber(ctx.maxValues?.max_drr);
    const util = maxDrr != null && maxDrr > 0 ? (drr / maxDrr) * 100 : null;
    let text = baseProblem;

    if (util != null) {
      text = text.replace(/\{utilization_perc\}/g, util.toFixed(0));
    } else {
      text = text
        .replace(/Используете только \{utilization_perc\}% рекламного потенциала\.?/g, '')
        .trim();
    }

    // Срезаем повтор «ДРР за 7Д ...» (индикатор уже «ДРР»).
    text = text.replace(/^ДРР\s+/i, '');

    return text;
  }

  // Замена «кластеру N» / «по кластеру N» на «кластеру «<name>»» из topClusters
  // + добавляем конкретные метрики из Jam (позиция сейчас vs 3Д назад, частота).
  const clusterMatch = slug.match(/^avg_pos_cluster_(\d+)_/);

  if (clusterMatch) {
    const rank = Number(clusterMatch[1]);
    const cluster = ctx.topClusters.find((c) => c.rank === rank);

    if (cluster) {
      const named = baseProblem.replace(
        new RegExp(`(кластер[аеу]?|кластер)\\s+${rank}\\b`, 'gi'),
        `$1 «${cluster.cluster_text}»`,
      );
      const jamSeries = ctx.jamByCluster.get(cluster.cluster_text) ?? [];

      if (jamSeries.length === 0) return named;

      const latest = jamSeries[jamSeries.length - 1];
      const threeBack = jamSeries.length >= 4 ? jamSeries[jamSeries.length - 4] : jamSeries[0];
      const fmtPos = (v: number | null) => (v == null || v <= 0 ? 'вне выдачи' : `${v}`);
      const parts: string[] = [];

      parts.push(`позиция ${fmtPos(latest.avg_position)}`);

      if (threeBack !== latest && threeBack.avg_position != null) {
        parts.push(`3Д назад ${fmtPos(threeBack.avg_position)}`);
      }

      if (latest.frequency != null && latest.frequency > 0) {
        parts.push(`частота ${latest.frequency.toLocaleString('ru-RU')}/день`);
      }

      if (latest.open_card != null) {
        parts.push(`открытий ${latest.open_card}`);
      }

      return `${named} (${parts.join(', ')})`;
    }
  }

  // Если в строке уже есть конкретные цифры — не обогащаем повторно.
  if (baseProblem.includes('при рынке')) return baseProblem;

  const yest = ctx.yesterday;
  const subj = ctx.subject;
  const append = (cur: string, market: string) =>
    `${baseProblem} (сейчас ${cur} при рынке ${market})`;

  if (slug === 'rating_less_then_market') {
    const cur = toNumber(yest.card_rating);
    const market = toNumber(subj?.card_rating_subject);

    if (cur != null && market != null) return append(cur.toFixed(2), market.toFixed(2));
  }

  if (slug === 'cart_perc_less_then_market') {
    const cur = toNumber(yest.add_to_cart_conversion);
    const market = toNumber(subj?.click_to_cart_subject);

    if (cur != null && market != null)
      return append(`${(cur * 100).toFixed(1)}%`, `${(market * 100).toFixed(1)}%`);
  }

  if (slug === 'card_cr_less_then_market') {
    const cur = toNumber(yest.click_to_order_conversion);
    const market = toNumber(subj?.click_to_order_subject);

    if (cur != null && market != null)
      return append(`${(cur * 100).toFixed(1)}%`, `${(market * 100).toFixed(1)}%`);
  }

  if (slug === 'order_perc_less_then_market') {
    const cur = toNumber(yest.cart_to_order_conversion);
    const market = toNumber(subj?.cart_to_order_subject);

    if (cur != null && market != null)
      return append(`${(cur * 100).toFixed(1)}%`, `${(market * 100).toFixed(1)}%`);
  }

  if (slug === 'ctr_search_less_then_market') {
    const cur = toNumber(yest.ctr_search);
    const market = toNumber(subj?.ctr_search_subject);

    if (cur != null && market != null)
      return append(`${(cur * 100).toFixed(2)}%`, `${(market * 100).toFixed(2)}%`);
  }

  return baseProblem;
}

// CTR warnings бэк не выгружает — синтезируем сами по subjects.
// Создаём warning если последний день CTR Поиск/Авто ниже соответствующей медианы рынка.
// TEMP: перенести на бэк — синтез CTR-опасностей.
function synthesizeCtrWarnings(raw: RawSnapshot): RawWarning[] {
  const out: RawWarning[] = [];
  const subjByNm = new Map<number, RawSubject>();

  for (const s of raw.subjects ?? []) subjByNm.set(s.nm_id, s);

  const yestByNm = new Map<number, ChecklistRow>();

  for (const r of raw.checklist3d) {
    if (r.date !== raw.date) continue;

    yestByNm.set(r.nm_id, r);
  }

  for (const [nm, subj] of subjByNm) {
    const yest = yestByNm.get(nm);

    if (!yest) continue;

    const ctrSearch = toNumber(yest.ctr_search);
    const ctrSearchSubj = toNumber(subj.ctr_search_subject);

    if (
      ctrSearch != null &&
      ctrSearch > 0 &&
      ctrSearchSubj != null &&
      ctrSearchSubj > 0 &&
      ctrSearch < ctrSearchSubj
    ) {
      out.push({
        nm_id: nm,
        slug: 'ctr_search_less_then_market',
        indicator: 'CTR в Поиске',
        problem: `Ниже среднерыночного: ${(ctrSearch * 100).toFixed(2)}% при рынке ${(ctrSearchSubj * 100).toFixed(2)}%`,
        hypothesis: null,
        group: 'Трафик',
        // Severity 3 (критическая) — отставание от рынка более 20%.
        severity: ctrSearch < ctrSearchSubj * 0.8 ? 3 : 2,
        actions: [
          {
            action_id: 'test_ctr_poisk',
            description: ACTION_DESCRIPTION_FALLBACK.test_ctr_poisk,
          },
        ],
      });
    }
  }

  return out;
}

// % Заказов из корзины выше рынка на 20%+ → товар продаётся дёшево, есть
// запас по цене. Бэк иногда не присылает этот slug, синтезируем сами.
// TEMP: перенести на бэк — синтез order_cr_above_market.
function synthesizeOrderCrAboveMarketWarnings(raw: RawSnapshot): RawWarning[] {
  const SLUG = 'order_cr_above_market_20_price_up';
  const out: RawWarning[] = [];
  const subjByNm = new Map<number, RawSubject>();

  for (const s of raw.subjects ?? []) subjByNm.set(s.nm_id, s);

  const yestByNm = new Map<number, ChecklistRow>();

  for (const r of raw.checklist3d) {
    if (r.date !== raw.date) continue;

    yestByNm.set(r.nm_id, r);
  }

  // Слаги, которые бэк уже мог прислать: не дублируем.
  const alreadyByNm = new Set<number>();

  for (const w of raw.warnings) {
    if (w.slug === SLUG) alreadyByNm.add(w.nm_id);
  }

  for (const [nm, subj] of subjByNm) {
    if (alreadyByNm.has(nm)) continue;

    const yest = yestByNm.get(nm);

    if (!yest) continue;

    const cur = toNumber(yest.cart_to_order_conversion);
    const market = toNumber(subj.cart_to_order_subject);

    if (cur == null || market == null || market <= 0) continue;

    if (cur < market * 1.2) continue;

    out.push({
      nm_id: nm,
      slug: SLUG,
      indicator: '% Заказов',
      problem: `Выше рынка на ${(((cur - market) / market) * 100).toFixed(0)}%: ${(cur * 100).toFixed(1)}% при рынке ${(market * 100).toFixed(1)}% — продаём дешевле рынка, есть запас по цене.`,
      hypothesis: null,
      group: 'Прибыль',
      severity: 2,
      actions: [
        {
          action_id: 'price_up',
          description: ACTION_DESCRIPTION_FALLBACK.price_up,
        },
      ],
    });
  }

  return out;
}

interface JamOpportunity {
  text: string;
  latestPos: number;
  latestFreq: number;
  sumOc: number;
  sumOrders: number;
  sumFreq: number;
  coverage: number; // sumOc / sumFreq за окно
  clusterCr: number;
  overallCr: number;
  uplift: number;
}

// ТОП-3 перспективных кластера у SKU: CR карточки (orders/open_card) выше
// средней по SKU при нормальной позиции и значимой частоте.
// TEMP: перенести на бэк — расчёт Jam-возможностей.
function computeJamOpportunities(ctx: SkuChecklistContext): JamOpportunity[] {
  const overallCr = toNumber(ctx.yesterday?.click_to_order_conversion);

  if (overallCr == null || overallCr <= 0) return [];

  if (ctx.jamByCluster.size === 0) return [];

  const opportunities: JamOpportunity[] = [];

  for (const [text, series] of ctx.jamByCluster) {
    if (series.length === 0) continue;

    const latest = series[series.length - 1];
    const sumOc = series.reduce((s, r) => s + (r.open_card ?? 0), 0);
    const sumOrders = series.reduce((s, r) => s + (r.orders ?? 0), 0);
    const sumFreq = series.reduce((s, r) => s + (r.frequency ?? 0), 0);
    const latestPos = latest.avg_position ?? 0;
    const latestFreq = latest.frequency ?? 0;

    // Критерии: статистика, значимая частота, ТОП-30, CR выше средней на 20%+.
    if (sumOrders < 2) continue;

    if (sumOc < 10) continue;

    if (latestFreq < 500) continue;

    if (latestPos <= 0 || latestPos > 30) continue;

    if (sumFreq <= 0) continue;

    const clusterCr = sumOrders / sumOc;

    if (clusterCr < overallCr * 1.2) continue;

    const coverage = sumOc / sumFreq;

    opportunities.push({
      text,
      latestPos,
      latestFreq,
      sumOc,
      sumOrders,
      sumFreq,
      coverage,
      clusterCr,
      overallCr,
      uplift: clusterCr / overallCr - 1,
    });
  }

  // Приоритет = sumOrders × uplift (больше заказов и больший отрыв CR).
  opportunities.sort((a, b) => b.sumOrders * b.uplift - a.sumOrders * a.uplift);

  return opportunities.slice(0, 3);
}

// Возможности из Jam: кластер, в котором CR карточки (orders/open_card) выше
// средней по SKU при нормальной позиции — надо зафиксировать его в Ручной РК
// Поиск и подняться в ТОП-10 по CPM.
// TEMP: перенести на бэк — синтез Jam-возможностей.
function synthesizeJamOpportunityWarnings(
  raw: RawSnapshot,
  checklistByNm: Map<number, SkuChecklistContext>,
): RawWarning[] {
  const out: RawWarning[] = [];

  if (!raw.jamClusters || raw.jamClusters.length === 0) return out;

  for (const [nm, ctx] of checklistByNm) {
    const opportunities = computeJamOpportunities(ctx);

    for (const op of opportunities) {
      out.push({
        nm_id: nm,
        slug: 'cluster_high_cr_potential',
        indicator: 'Потенциал кластера',
        problem:
          `Кластер «${op.text}»: CR карточки ${(op.clusterCr * 100).toFixed(1)}% ` +
          `(выше средней по карточке ${(op.overallCr * 100).toFixed(1)}%), ` +
          `позиция ${op.latestPos}, охват ${(op.coverage * 100).toFixed(2)}%` +
          ` — кластер недоиспользован`,
        hypothesis:
          'Зафиксировать кластер в Ручной РК Поиск, поднять ставку CPM до удержания в ТОП-10.',
        group: 'Трафик',
        severity: 2,
        actions: [
          {
            action_id: 'fix_cluster',
            description: ACTION_DESCRIPTION_FALLBACK.fix_cluster,
          },
        ],
        clusterScope: op.text,
      });
    }
  }

  return out;
}

function explodeIntoTasks(
  raw: RawSnapshot,
  cardsByNm: Map<number, RawCard>,
  buyoutsByNm: Map<number, number>,
  checklistByNm: Map<number, SkuChecklistContext>,
  abcByNm: Map<number, AbcCategory>,
  ageByNm: Map<number, number | null>,
): ActionPlanRow[] {
  const buckets = new Map<string, Bucket>();
  // Объединяем реальные warnings от бэка с синтезированными:
  // CTR + Jam-потенциал кластеров.
  const allWarnings = [
    ...raw.warnings,
    ...synthesizeCtrWarnings(raw),
    ...synthesizeJamOpportunityWarnings(raw, checklistByNm),
    ...synthesizeOrderCrAboveMarketWarnings(raw),
  ];

  for (const w of allWarnings) {
    const actions = w.actions ?? [];

    if (actions.length === 0) continue;

    const card = cardsByNm.get(w.nm_id);
    const ctx = checklistByNm.get(w.nm_id) ?? null;
    const yest = ctx?.yesterday;

    // Пропускаем устаревшие warning'и — метрика на yest уже не хуже рынка.
    if (isWarningStale(w.slug, ctx)) continue;

    const warning: ContributingWarning = {
      slug: w.slug,
      indicator: w.indicator,
      problem: enrichWarningProblem(w.slug, w.problem, ctx),
      hypothesis: w.hypothesis,
      group: parseGroup(w.group),
      severity: w.severity,
    };

    // Если для этого slug есть override — заменяем все actions на канонический набор.
    const overrideIds = SLUG_ACTION_OVERRIDE[w.slug];
    const baseActions = overrideIds
      ? overrideIds.map((id) => ({
          action_id: id,
          description: ACTION_DESCRIPTION_FALLBACK[id] ?? id,
        }))
      : actions;

    const skuAbc = abcByNm.get(w.nm_id) ?? 'grow';

    // Гард по марже до ДРР для price_down. На сливе условие мягче — нужна
    // только положительная маржа (>0): снижать цену в минусовой марже некуда,
    // фокус смещается на конверсии / точечный Поиск.
    const margBeforeAdv = toNumber(yest?.marg_without_adv);
    const priceDownFloor = skuAbc === 'liquidate' ? 0 : MIN_MARGIN_FOR_PRICE_DOWN;
    let effectiveActions = baseActions.map((action) => {
      if (
        action.action_id === 'price_down' &&
        margBeforeAdv != null &&
        margBeforeAdv < priceDownFloor
      ) {
        return {
          action_id: 'fix_unit_economics',
          description: ACTION_DESCRIPTION_FALLBACK.fix_unit_economics,
        };
      }

      return action;
    });

    // На сливе: Полки → стоп, общая оптимизация → точечная fix_cluster,
    // часть действий полностью отбрасываем.
    if (skuAbc === 'liquidate') {
      effectiveActions = effectiveActions
        .filter((a) => !LIQUIDATE_SUPPRESSED_ACTIONS.has(a.action_id))
        .map((a) => {
          const remap = LIQUIDATE_ACTION_REMAP[a.action_id];

          if (!remap) return a;

          return {
            action_id: remap,
            description: ACTION_DESCRIPTION_FALLBACK[remap] ?? remap,
          };
        });
    }

    // Дедуп: разные пути (override → remap → ...) могут привести к одному
    // action_id. Иначе один warning попадёт в bucket дважды.
    effectiveActions = Array.from(new Map(effectiveActions.map((a) => [a.action_id, a])).values());

    // Если РК не запущена за последние 3 дня (adv_sum = 0) — нет смысла
    // в действиях, требующих работающей РК (снизить/повысить CPM,
    // оптимизировать кластеры, тест CTR, остановить, и т.п.).
    // increase_adv_budget_* остаётся — он как раз про запуск.
    const days = ctx?.daysSorted ?? [];
    const advSum3d = days.slice(-3).reduce((s, r) => s + (toNumber(r.adv_sum) ?? 0), 0);
    const noAdsRunning = advSum3d <= 0;

    if (noAdsRunning) {
      effectiveActions = effectiveActions.filter((a) => !REQUIRES_RK_RUNNING.has(a.action_id));
    }

    // Определяем «кластерный скоуп» этого warning'а:
    //  • Jam-возможность — явно проставленный clusterScope.
    //  • avg_pos_cluster_N_* — имя кластера из topClusters по rank=N.
    // Применяем скоуп только к действию fix_cluster (cluster-specific задача).
    let clusterScope: string | null = w.clusterScope ?? null;

    if (!clusterScope) {
      const m = w.slug.match(/^avg_pos_cluster_(\d+)_/);

      if (m && ctx) {
        const rank = Number(m[1]);
        const c = ctx.topClusters.find((x) => x.rank === rank);

        if (c) clusterScope = c.cluster_text;
      }
    }

    for (const action of effectiveActions) {
      const scope = action.action_id === 'fix_cluster' ? clusterScope : null;
      const key = scope
        ? `${w.nm_id}:${action.action_id}:${scope}`
        : `${w.nm_id}:${action.action_id}`;
      const existing = buckets.get(key);

      if (existing) {
        // Дедуп по slug — один и тот же warning может прийти в bucket
        // через несколько путей (override + remap, оба ведут к одному action).
        if (!existing.warnings.some((w) => w.slug === warning.slug)) {
          existing.warnings.push(warning);
        }
      } else {
        buckets.set(key, {
          nmId: w.nm_id,
          productTitle: card?.title ?? null,
          vendorCode: card?.vendor_code ?? null,
          actionId: action.action_id,
          actionDescription: action.description ?? action.action_id,
          clusterScope: scope,
          warnings: [warning],
          buyouts30d: buyoutsByNm.get(w.nm_id) ?? null,
          stocksRub: toNumber(yest?.all_stocks_rub),
          stocksUnits: toNumber(yest?.stocks_total) ?? toNumber(yest?.stocks),
          profitYesterday: toNumber(yest?.profit_with_adv),
          marginYesterday: toNumber(yest?.marg_with_adv),
          ctx,
        });
      }
    }
  }

  const totalBuyouts30d = Array.from(buyoutsByNm.values()).reduce((sum, v) => sum + v, 0);

  // Доля капитала SKU = stocksRub_nm / sum(stocksRub) — для критериев значимости.
  const stocksRubByNm = new Map<number, number>();

  for (const bucket of buckets.values()) {
    if (bucket.stocksRub != null && !stocksRubByNm.has(bucket.nmId)) {
      stocksRubByNm.set(bucket.nmId, bucket.stocksRub);
    }
  }

  const totalStocksRub = Array.from(stocksRubByNm.values()).reduce((s, v) => s + v, 0);

  // Считаем критические опасности и привязываем их к конкретным action_id один раз per SKU.
  const criticalsByNmAction = new Map<number, Map<string, CriticalIssue[]>>();
  const actionIdsByNm = new Map<number, Set<string>>();

  for (const bucket of buckets.values()) {
    const set = actionIdsByNm.get(bucket.nmId) ?? new Set<string>();

    set.add(bucket.actionId);
    actionIdsByNm.set(bucket.nmId, set);
  }

  const ctxByNm = new Map<number, SkuChecklistContext | null>();

  for (const bucket of buckets.values()) {
    if (!ctxByNm.has(bucket.nmId)) ctxByNm.set(bucket.nmId, bucket.ctx);
  }

  // Критические опасности показываем только для значимых SKU:
  // доля выкупов ≥5% либо доля капитала ≥5%. Незначимые «не делают погоду».
  const SIGNIFICANCE_THRESHOLD = 0.05;

  for (const [nm, ctx] of ctxByNm) {
    const buyouts = buyoutsByNm.get(nm) ?? 0;
    const stocksR = stocksRubByNm.get(nm) ?? 0;
    const revenueShare = totalBuyouts30d > 0 ? buyouts / totalBuyouts30d : 0;
    const capitalShare = totalStocksRub > 0 ? stocksR / totalStocksRub : 0;
    const significant =
      revenueShare >= SIGNIFICANCE_THRESHOLD || capitalShare >= SIGNIFICANCE_THRESHOLD;

    if (!significant) {
      criticalsByNmAction.set(nm, new Map());
      continue;
    }

    const allCriticals = detectCriticalIssues(ctx);
    const ids = actionIdsByNm.get(nm) ?? new Set<string>();

    criticalsByNmAction.set(nm, attachCriticalsToActions(allCriticals, ids));
  }

  const tasks: ActionPlanRow[] = [];

  for (const [key, bucket] of buckets) {
    // Для ценовых задач (price_up/price_down) обязательно показываем текущую
    // маржу: пользователь должен видеть, на каком запасе двигает цену.
    if (bucket.actionId === 'price_up' || bucket.actionId === 'price_down') {
      const yest = bucket.ctx?.yesterday;
      const mBefore = toNumber(yest?.marg_without_adv);
      const mAfter = toNumber(yest?.marg_with_adv);

      if (mBefore != null || mAfter != null) {
        const parts: string[] = [];

        if (mBefore != null) parts.push(`до ДРР ${(mBefore * 100).toFixed(1)}%`);

        if (mAfter != null) parts.push(`с ДРР ${(mAfter * 100).toFixed(1)}%`);

        bucket.warnings.unshift({
          slug: '_margin_info',
          indicator: 'Маржа сейчас',
          problem: parts.join(', '),
          hypothesis: null,
          group: 'profit',
          severity: 1,
        });
      }
    }

    const sortedWarnings = [...bucket.warnings].sort(
      (a, b) => (b.severity ?? 0) - (a.severity ?? 0),
    );
    const top = sortedWarnings[0];
    const slugs = new Set(sortedWarnings.map((w) => w.slug));
    const category = ACTION_TO_CATEGORY[bucket.actionId] ?? 'traffic';
    const revenueShare =
      totalBuyouts30d > 0 && bucket.buyouts30d != null ? bucket.buyouts30d / totalBuyouts30d : 0;
    const card = cardsByNm.get(bucket.nmId);
    const ageDays = ageByNm.get(bucket.nmId) ?? null;
    const abc = abcByNm.get(bucket.nmId) ?? 'grow';
    const phase = deriveBasePhase(abc, ageDays);

    // SKU «Сливать» — не предлагаем поставку, баллы за отзывы, фиксацию кластера.
    // Эти действия имеют смысл только если товар развиваем; на ликвидации они
    // только тратят бюджет/время.
    if (abc === 'liquidate' && LIQUIDATE_SUPPRESSED_ACTIONS.has(bucket.actionId)) {
      continue;
    }

    tasks.push({
      id: key,
      nmId: bucket.nmId,
      productImageUrl: null,
      productTitle: bucket.productTitle,
      vendorCode: bucket.vendorCode,
      productCreatedAt: card?.created_at ?? null,
      productAgeDays: ageDays,
      actionId: bucket.actionId,
      actionDescription: canonicalActionDescription(bucket.actionId, bucket.actionDescription),
      clusterScope: bucket.clusterScope,
      group: top.group,
      category,
      tint: deriveTint(category, bucket.actionId),
      severity: top.severity,
      warnings: sortedWarnings,
      buyouts30d: bucket.buyouts30d,
      revenueShare,
      stocksRub: bucket.stocksRub,
      stocksUnits: bucket.stocksUnits,
      capitalShare:
        totalStocksRub > 0 && bucket.stocksRub != null ? bucket.stocksRub / totalStocksRub : 0,
      criticalIssues: criticalsByNmAction.get(bucket.nmId)?.get(bucket.actionId) ?? [],
      profitYesterday: bucket.profitYesterday,
      marginYesterday: bucket.marginYesterday,
      // На сливе потенциал прибыли = 0: цель не нарастить прибыль, а
      // освободить капитал, в лучшем случае выйти в ноль.
      profitPotential:
        abc === 'liquidate'
          ? null
          : deriveTaskPotential(
              category,
              bucket.actionId,
              slugs,
              bucket.ctx,
              bucket.buyouts30d ?? 0,
            ),
      goal: deriveTaskGoal(category, slugs, bucket.ctx, bucket.actionId, bucket.clusterScope, abc),
      howTo: deriveHowTo(bucket.actionId, bucket.clusterScope, abc),
      actionScore: computeActionScore(bucket, top.severity),
      abcCategory: abc,
      phase,
      phaseRelevance: deriveRelevance(bucket.actionId, phase),
      status: 'new',
    });
  }

  tasks.sort((a, b) => {
    const score = b.actionScore - a.actionScore;

    if (score !== 0) return score;

    const sev = (b.severity ?? 0) - (a.severity ?? 0);

    if (sev !== 0) return sev;

    return a.nmId - b.nmId;
  });

  return tasks;
}

function computeActionScore(bucket: Bucket, severity: number | null): number {
  const sev = severity ?? 0;
  const dailyRevenue = bucket.ctx?.threeDayAvgBuyoutsRub ?? 0;
  const margin = bucket.ctx?.threeDayAvgMargin ?? 0;
  const marginGap = Math.max(0, TARGET_MARGIN - margin);
  const revenueAtRisk = dailyRevenue * marginGap * sev;
  const lossBonus = Math.max(0, -(bucket.profitYesterday ?? 0)) * sev;

  return revenueAtRisk + lossBonus;
}

// JSON-фикстура: структура совпадает с RawSnapshot, но TS выводит из JSON-импорта
// слишком узкий литеральный тип — приводим один раз на границе модуля.
const snapshotData: RawSnapshot = snapshot as RawSnapshot;

export async function loadActionPlan(workspaceId: number): Promise<ActionPlanResponse> {
  void workspaceId;
  const raw = snapshotData;
  const cardsByNm = new Map<number, RawCard>();

  for (const c of raw.cards) cardsByNm.set(c.nm_id, c);

  const buyoutsByNm = new Map<number, number>();

  for (const b of raw.buyouts30d) {
    const v = toNumber(b.buyouts_30d);

    if (v != null) buyoutsByNm.set(b.nm_id, v);
  }

  const checklistByNm = buildChecklistIndex(raw);
  const abcByNm = computeAbcCategories(raw);
  const ageByNm = new Map<number, number | null>();

  for (const c of raw.cards) ageByNm.set(c.nm_id, computeProductAgeDays(c.created_at, raw.date));

  const rows = explodeIntoTasks(raw, cardsByNm, buyoutsByNm, checklistByNm, abcByNm, ageByNm);
  const focusSku = buildFocusSku(rows, {});

  return {
    date: raw.date,
    rows,
    focusSku,
    summary: computeSummary(rows),
  };
}

// Pure transform: re-applies manual overrides on top of base rows.
// Re-computes phase + relevance per SKU + rebuilds FocusSku list.
export function applyManualOverrides(
  baseRows: ActionPlanRow[],
  overridesByNm: Record<number, ManualOverride>,
): { rows: ActionPlanRow[]; focusSku: FocusSkuRow[] } {
  const rows = baseRows.map((r) => {
    const ov = overridesByNm[r.nmId];

    if (!ov || !ov.intent) return r;

    const newPhase = applyManualPhaseOverrides(r.phase, ov);
    let relevance: PhaseRelevance = deriveRelevance(r.actionId, newPhase);

    if (relevance !== 'suppressed' && suppressedByIntent(r.actionId, ov)) {
      relevance = 'suppressed';
    }

    if (newPhase === r.phase && relevance === r.phaseRelevance) return r;

    return { ...r, phase: newPhase, phaseRelevance: relevance };
  });
  const focusSku = buildFocusSku(rows, overridesByNm);

  return { rows, focusSku };
}

function buildFocusSku(
  rows: ActionPlanRow[],
  overridesByNm: Record<number, ManualOverride>,
): FocusSkuRow[] {
  const byNm = new Map<number, ActionPlanRow[]>();

  for (const r of rows) {
    if (r.revenueShare < FOCUS_REVENUE_SHARE_THRESHOLD) continue;

    const list = byNm.get(r.nmId) ?? [];

    list.push(r);
    byNm.set(r.nmId, list);
  }

  const focus: FocusSkuRow[] = [];

  for (const [nmId, skuRows] of byNm) {
    const lead = skuRows[0];
    const ov = overridesByNm[nmId] ?? {};
    // Дедуп по action_id (одно действие = одна задача в фокусе)
    const seenAction = new Set<string>();
    const dedup: ActionPlanRow[] = [];

    for (const r of skuRows) {
      if (seenAction.has(r.actionId)) continue;

      seenAction.add(r.actionId);
      dedup.push(r);
    }

    // Активные задачи фазы — сортируем по потенциалу desc, берём 2 топовые.
    // Остальные активные + secondary + suppressed → «Сделать после».
    const activePool = dedup
      .filter((r) => r.phaseRelevance === 'active')
      .sort((a, b) => (b.profitPotential ?? 0) - (a.profitPotential ?? 0));
    const main = activePool.slice(0, 2);
    const rest = [
      ...activePool.slice(2),
      ...dedup.filter((r) => r.phaseRelevance === 'secondary'),
    ].sort((a, b) => (b.profitPotential ?? 0) - (a.profitPotential ?? 0));
    const suppressed = dedup.filter((r) => r.phaseRelevance === 'suppressed');

    focus.push({
      nmId,
      productImageUrl: lead.productImageUrl,
      productTitle: lead.productTitle,
      vendorCode: lead.vendorCode,
      productAgeDays: lead.productAgeDays,
      buyouts30d: lead.buyouts30d ?? 0,
      revenueShare: lead.revenueShare,
      phase: lead.phase,
      abcCategory: lead.abcCategory,
      manualOverrides: ov,
      activeTasks: main,
      secondaryTasks: rest,
      suppressedTasks: suppressed,
      profitYesterday: lead.profitYesterday,
      potentialPerDay: main.reduce((s, r) => s + Math.max(r.profitPotential ?? 0, 0), 0) || null,
    });
  }

  focus.sort((a, b) => b.revenueShare - a.revenueShare);

  return focus;
}

export function computeSummary(rows: ActionPlanRow[]) {
  const lossPerDay = rows
    .filter((r) => r.status !== 'done' && (r.profitYesterday ?? 0) < 0)
    .reduce((sum, r) => sum + (r.profitYesterday ?? 0), 0);
  const potentialPerDay = rows
    .filter((r) => r.status !== 'done')
    .reduce((sum, r) => sum + Math.max(r.profitPotential ?? 0, 0), 0);
  const doneCount = rows.filter((r) => r.status === 'done').length;

  return {
    lossPerDay,
    potentialPerDay,
    doneCount,
    totalCount: rows.length,
  };
}
