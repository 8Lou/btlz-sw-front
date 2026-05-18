export type ActionPlanGroup =
  | 'profit'
  | 'stocks'
  | 'traffic'
  | 'conversions'
  | 'product_card'
  | 'observation';

export const GROUP_LABEL_RU: Record<ActionPlanGroup, string> = {
  profit: 'Прибыль',
  stocks: 'Остатки',
  traffic: 'Трафик',
  conversions: 'Конверсии',
  product_card: 'Карточка товара',
  observation: 'Наблюдения',
};

const RU_TO_GROUP: Record<string, ActionPlanGroup> = {
  Прибыль: 'profit',
  Остатки: 'stocks',
  Трафик: 'traffic',
  Конверсии: 'conversions',
  'Карточка товара': 'product_card',
  Наблюдения: 'observation',
};

export function parseGroup(raw: string): ActionPlanGroup {
  return RU_TO_GROUP[raw] ?? 'observation';
}

export type ActionPlanStatus = 'new' | 'in_progress' | 'done' | 'postponed' | 'pending' | 'deleted';

export type TaskTint = 'pause' | 'growth' | 'supply' | 'conversion' | 'neutral';

// Группа действия по справочнику Опасности 2.0 → лист «Действия».
// Совпадает 1:1 с табами фокуса.
export type ActionGroup = 'traffic' | 'conversions' | 'stocks' | 'profit';

export const ACTION_GROUPS: ActionGroup[] = ['traffic', 'conversions', 'stocks', 'profit'];

export const ACTION_GROUP_LABEL: Record<ActionGroup, string> = {
  traffic: 'Трафик',
  conversions: 'Конверсии',
  stocks: 'Остатки',
  profit: 'Прибыль',
};

// Алиасы для обратной совместимости в существующем коде. Постепенно вытеснить.
export type FocusCategory = ActionGroup;
export const FOCUS_CATEGORIES = ACTION_GROUPS;
export const FOCUS_CATEGORY_LABEL = ACTION_GROUP_LABEL;

// 4 категории ABC-анализа из RNP (формула в src/wb/wbRnp/wbRnp.model.getCardsData.sql)
export type AbcCategory = 'retain' | 'top_grow' | 'grow' | 'liquidate';

export const ABC_LABEL: Record<AbcCategory, string> = {
  retain: 'Удерживать',
  top_grow: 'ТОП Развивать',
  grow: 'Развивать',
  liquidate: 'Сливать',
};

// Фаза товара — определяет какой план действий имеет смысл
export type Phase = 'new' | 'liquidation' | 'profit_growth' | 'traffic_growth' | 'maintain';

export const PHASE_LABEL: Record<Phase, string> = {
  new: 'Новый товар',
  liquidation: 'Распродажа',
  profit_growth: 'Рост прибыли',
  traffic_growth: 'Рост охвата трафика',
  maintain: 'Удержание',
};

// Релевантность задачи в текущей фазе SKU
export type PhaseRelevance = 'active' | 'secondary' | 'suppressed';

// Ручной статус менеджера по SKU — single select, переопределяет автоматическую фазу.
export type ManualIntent =
  | 'awaiting_season'
  | 'awaiting_supply'
  | 'capital_out'
  | 'ramp_up'
  | 'max_profit';

export const MANUAL_INTENTS: ManualIntent[] = [
  'awaiting_season',
  'awaiting_supply',
  'capital_out',
  'ramp_up',
  'max_profit',
];

export const MANUAL_INTENT_LABEL: Record<ManualIntent, string> = {
  awaiting_season: 'Ждём сезон',
  awaiting_supply: 'Ждём поставку',
  capital_out: 'Выводим капитал',
  ramp_up: 'Раскачиваем',
  max_profit: 'МАХ прибыль',
};

export interface ManualOverride {
  intent?: ManualIntent;
}

export interface ContributingWarning {
  slug: string;
  indicator: string;
  problem: string;
  hypothesis: string | null;
  group: ActionPlanGroup;
  severity: number | null;
}

// Критические опасности — требуют действий «сейчас», поднимают задачу в самый верх.
export type CriticalKind =
  | 'drr_above_max_3d'
  | 'cpc_or_price_above_max_3d'
  | 'low_marg_after_drr'
  | 'ctr_drop_30_3d'
  | 'ctr_below_subject_half_3d'
  | 'position_drop_30_in_top'
  | 'returns_above_10_3d'
  | 'unprofitable_streak'
  | 'no_sales_with_stocks'
  | 'negative_reviews'
  | 'sales_drop_50_vs_avg'
  | 'key_size_low_stock';

export interface CriticalIssue {
  kind: CriticalKind;
  label: string;
}

export interface ActionPlanRow {
  id: string;
  nmId: number;
  productImageUrl: string | null;
  productTitle: string | null;
  vendorCode: string | null;
  productCreatedAt: string | null;
  productAgeDays: number | null;
  actionId: string;
  actionDescription: string;
  // Кластер, к которому привязана задача (для action_id='fix_cluster').
  // Для остальных action — null. Нужен для группировки в логе по
  // (nmId, actionId, clusterScope) — иначе задачи на разные кластеры
  // одной карточки слиплись бы в одну строку.
  clusterScope: string | null;
  group: ActionPlanGroup;
  category: FocusCategory;
  tint: TaskTint;
  severity: number | null;
  warnings: ContributingWarning[];
  buyouts30d: number | null;
  revenueShare: number;
  stocksRub: number | null;
  stocksUnits: number | null;
  // Доля капитала SKU в общей сумме остатков (по себесу).
  capitalShare: number;
  criticalIssues: CriticalIssue[];
  profitYesterday: number | null;
  marginYesterday: number | null;
  profitPotential: number | null;
  goal: string;
  // Конкретная инструкция «что делать» — рендерится между Цель и Причины.
  howTo: string;
  actionScore: number;
  abcCategory: AbcCategory;
  phase: Phase;
  phaseRelevance: PhaseRelevance;
  status: ActionPlanStatus;
  // UI-метаданные: сводный заголовок группы в свёрнутом «Логе действий».
  // Заполняется только во фронтенде в page.tsx (collapseLogByAction) перед
  // передачей в TaskTable; бэк это поле игнорирует.
  _logGroup?: ActionPlanLogGroup;
}

// Метаданные «сводной строки» в свёрнутом логе действий (план §10).
// Группа — это последовательность закрытых задач одного действия по одной
// карточке (nmId, actionId, clusterScope). role='header' — сводная строка
// (самая свежая запись группы), role='child' — детальная запись внутри
// раскрытой группы. size — общее число итераций (ставится только в header).
export interface ActionPlanLogGroup {
  key: string; // `${nmId}:${actionId}:${clusterScope ?? ''}`
  role: 'header' | 'child';
  size?: number;
}

// Сводная строка фокуса — 1 SKU
export interface FocusSkuRow {
  nmId: number;
  productImageUrl: string | null;
  productTitle: string | null;
  vendorCode: string | null;
  productAgeDays: number | null;
  buyouts30d: number;
  revenueShare: number;
  phase: Phase;
  abcCategory: AbcCategory;
  manualOverrides: ManualOverride;
  activeTasks: ActionPlanRow[];
  secondaryTasks: ActionPlanRow[];
  suppressedTasks: ActionPlanRow[];
  profitYesterday: number | null;
  potentialPerDay: number | null;
}

export interface ActionPlanSummary {
  lossPerDay: number;
  potentialPerDay: number;
  doneCount: number;
  totalCount: number;
}

export interface ActionPlanResponse {
  date: string;
  rows: ActionPlanRow[];
  focusSku: FocusSkuRow[];
  summary: ActionPlanSummary;
}

export const FOCUS_REVENUE_SHARE_THRESHOLD = 0.05;
export const NEW_PRODUCT_AGE_DAYS = 30;

export const CRITICAL_MIN_CAPITAL_SHARE = 0.05;

export function isSignificantSku(
  row: Pick<ActionPlanRow, 'revenueShare' | 'capitalShare'>,
): boolean {
  return (
    row.revenueShare >= FOCUS_REVENUE_SHARE_THRESHOLD ||
    row.capitalShare >= CRITICAL_MIN_CAPITAL_SHARE
  );
}

export const MS_IN_DAY = 86_400_000;
