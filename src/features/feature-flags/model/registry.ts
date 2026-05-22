import { isDevEnvironment } from '@/shared/consts/environment';
import { PAGE_ENV_GUARDS } from '../config/page-env-guards';
import type { FeatureFlagDefinition, FeatureFlagDefinitionPage } from './types';

export const FLAG_REGISTRY = {
  PAGE_RNP: {
    key: 'page.rnp',
    label: 'РНП',
    description: 'Раздел РНП',
    category: 'page',
    defaultValue: true,
    routePattern: '/rnp',
    envGuard: PAGE_ENV_GUARDS.RNP,
    sidebar: {
      variant: 'link',
      label: 'РНП',
      order: 10,
      iconId: 'rnp',
      routeKey: 'RNP',
      requiresWorkspace: true,
    },
  },
  PAGE_CHECKLIST: {
    key: 'page.checklist',
    label: 'Чеклист',
    description: 'Раздел Чек-лист',
    category: 'page',
    defaultValue: true,
    routePattern: '/checklist',
    envGuard: PAGE_ENV_GUARDS.Checklist,
    sidebar: {
      variant: 'link',
      label: 'Чек-лист',
      order: 20,
      iconId: 'checklist',
      routeKey: 'CHECKLIST',
      requiresWorkspace: false,
    },
  },
  PAGE_CONSOLIDATED_CHECKLIST: {
    key: 'page.consolidated-checklist',
    label: 'Сводный чек-лист',
    description: 'Раздел Сводный чек-лист',
    category: 'page',
    defaultValue: false,
    routePattern: '/checklist-summary',
    envGuard: PAGE_ENV_GUARDS.ConsolidatedChecklist,
    sidebar: {
      variant: 'link',
      label: 'Сводный чек-лист',
      order: 30,
      iconId: 'checklist',
      routeKey: null,
      requiresWorkspace: false,
    },
  },
  PAGE_UNIT: {
    key: 'page.unit',
    label: 'Unit',
    description: 'Раздел Юнит-экономика',
    category: 'page',
    defaultValue: true,
    routePattern: '/unit',
    envGuard: PAGE_ENV_GUARDS.Unit,
    sidebar: {
      variant: 'link',
      label: 'Unit',
      order: 40,
      iconId: 'unit',
      routeKey: 'UNIT',
      requiresWorkspace: false,
    },
  },
  PAGE_PROMOTIONS: {
    key: 'page.promotions',
    label: 'Раздачи',
    description: 'Раздел Раздачи',
    category: 'page',
    defaultValue: true,
    routePattern: '/promotions',
    envGuard: PAGE_ENV_GUARDS.Promotions,
    sidebar: {
      variant: 'link',
      label: 'Раздачи',
      order: 50,
      iconId: 'promotions',
      routeKey: 'PROMOTIONS',
      requiresWorkspace: false,
    },
  },
  PAGE_OPIU: {
    key: 'page.opiu',
    label: 'ОпиУ',
    description: 'Раздел ОпиУ',
    category: 'page',
    defaultValue: false,
    routePattern: '/oppiu',
    envGuard: PAGE_ENV_GUARDS.OPIU,
    sidebar: {
      variant: 'link',
      label: 'ОпиУ',
      order: 60,
      iconId: 'opiu',
      routeKey: null,
      requiresWorkspace: false,
    },
  },
  PAGE_FIN_REPORT_SKU: {
    key: 'page.fin-report-sku',
    label: 'Фин отчет SKU',
    description: 'Финансовый отчет по SKU',
    category: 'page',
    defaultValue: false,
    routePattern: '/fin-report-sku',
    envGuard: PAGE_ENV_GUARDS.FinReportSKU,
    sidebar: {
      variant: 'link',
      label: 'Фин отчет SKU',
      order: 70,
      iconId: 'fin-report-sku',
      routeKey: null,
      requiresWorkspace: false,
    },
  },
  PAGE_JAM: {
    key: 'page.jam',
    label: 'Джем',
    description: 'Раздел Джем',
    category: 'page',
    defaultValue: true,
    routePattern: '/jam',
    envGuard: PAGE_ENV_GUARDS.Jam,
    sidebar: {
      variant: 'link',
      label: 'Джем',
      order: 80,
      iconId: 'jam',
      routeKey: 'JAM',
      requiresWorkspace: false,
    },
  },
  PAGE_STOCK: {
    key: 'page.stock',
    label: 'Акции',
    description: 'Раздел Акции',
    category: 'page',
    defaultValue: false,
    routePattern: '/stock',
    envGuard: PAGE_ENV_GUARDS.Stock,
    sidebar: {
      variant: 'link',
      label: 'Акции',
      order: 90,
      iconId: 'stock',
      routeKey: null,
      requiresWorkspace: false,
    },
  },
  PAGE_TELEGRAM_REPORT: {
    key: 'page.telegram-report',
    label: 'Отчет Telegram',
    description: 'Отчет в Telegram',
    category: 'page',
    defaultValue: false,
    routePattern: '/telegram-report',
    envGuard: PAGE_ENV_GUARDS.TelegramReport,
    sidebar: {
      variant: 'link',
      label: 'Отчет Telegram',
      order: 100,
      iconId: 'telegram-report',
      routeKey: null,
      requiresWorkspace: false,
    },
  },
  PAGE_EXTERNAL_COSTS: {
    key: 'page.external-costs',
    label: 'Внешние расходы',
    description: 'Раздел Внешние расходы',
    category: 'page',
    defaultValue: true,
    routePattern: '/external-costs',
    envGuard: PAGE_ENV_GUARDS.ExternalCosts,
    sidebar: {
      variant: 'link',
      label: 'Внешние расходы',
      order: 110,
      iconId: 'external-costs',
      routeKey: 'EXTERNAL_COSTS',
      requiresWorkspace: true,
    },
  },
  PAGE_ENTRY_POINTS: {
    key: 'page.entry-points',
    label: 'Точки входа',
    description: 'Раздел Точки входа',
    category: 'page',
    defaultValue: true,
    routePattern: '/entry-points',
    envGuard: PAGE_ENV_GUARDS.EntryPoints,
    sidebar: {
      variant: 'link',
      label: 'Точки входа',
      order: 120,
      iconId: 'entry-points',
      routeKey: 'ENTRY_POINTS',
      requiresWorkspace: true,
    },
  },
  PAGE_PLANNING: {
    key: 'page.planning',
    label: 'Планирование',
    description: 'Раздел Планирование',
    category: 'page',
    defaultValue: true,
    routePattern: '/planning',
    envGuard: PAGE_ENV_GUARDS.Planning,
    sidebar: {
      variant: 'planning-group',
      order: 130,
    },
  },
  PAGE_PLANNING_ACTIONS: {
    key: 'page.planning.actions',
    label: 'Планирование: План действий',
    description:
      'Подраздел «Действия» в Планировании. Сайдбарный подпункт скрывается флагом, ' +
      'middleware редиректит при заходе по прямой ссылке.',
    category: 'page',
    defaultValue: true,
    routePattern: '/planning/actions',
    envGuard: PAGE_ENV_GUARDS.PlanningActions,
    ticket: '!436',
    sidebar: {
      variant: 'hidden',
    },
  },
  FEAT_RNP_ACTION_PLAN: {
    key: 'feat.rnp.action-plan',
    label: 'РНП: План действий',
    description:
      'Редактируемый план действий по карточке в РНП (создание/обновление/удаление задач)',
    category: 'feature',
    defaultValue: false,
    envGuard: isDevEnvironment,
    ticket: '!386',
  },
  FEAT_RNP_ACTION_LOG: {
    key: 'feat.rnp.action-log',
    label: 'РНП: Лог действий',
    description: 'Редактируемый лог действий по карточке в РНП',
    category: 'feature',
    defaultValue: false,
    envGuard: isDevEnvironment,
    ticket: '!386',
  },
  FEAT_RNP_CHECKLIST_CRITICALITY: {
    key: 'feat.rnp.checklist-criticality',
    label: 'РНП: Критичность из чек-листа',
    description: 'Показатель критичности (severity) по карточке из чек-листа в шапке карточки РНП',
    category: 'feature',
    defaultValue: false,
    envGuard: isDevEnvironment,
    ticket: '!386',
  },
  FEAT_RNP_WEEKLY_SUMMARY: {
    key: 'feat.rnp.weekly-summary',
    label: 'РНП: Недельные саммари',
    description: 'Колонки "План нед." и "Прогноз нед." с итогами по неделе в таблицах РНП',
    category: 'feature',
    defaultValue: false,
    envGuard: isDevEnvironment,
    ticket: '!386',
  },
  FEAT_JAM_ACTION_PLAN: {
    key: 'feat.jam.action-plan',
    label: 'Джем: План действий',
    description:
      'Кнопка «План действий» в шапке Джема с поповером по кластерам: что развивать и что исключать.',
    category: 'feature',
    defaultValue: false,
    envGuard: isDevEnvironment,
    ticket: '!420',
  },
  FEAT_TARIFFS: {
    key: 'feat.tariffs',
    label: 'Тарифы',
    description: 'Вкладка «Тариф» в профиле, оплата и блокировка разделов без активной подписки',
    category: 'feature',
    defaultValue: true,
    ticket: '!466',
  },
  FEAT_BILLING_API_MOCK: {
    key: 'feat.billing-api-mock',
    label: 'Billing API (моки)',
    description:
      'Запросы billing и проверка подписки через /api-mock/billing вместо NEXT_PUBLIC_API_URL. ' +
      'Дефолт берётся из env NEXT_PUBLIC_USE_BILLING_API_MOCK, флаг в админке переопределяет.',
    category: 'feature',
    defaultValue: process.env.NEXT_PUBLIC_USE_BILLING_API_MOCK === 'true',
    ticket: '64400948',
  },
  FEAT_UNIT_ACTIVE_SKU: {
    key: 'feat.unit.active-sku',
    label: 'Unit: Активные SKU',
    description:
      'Колонка «Актив», кнопки «Выбрать Активные SKU» и «Лимиты», счётчик «Всего SKU» и сейв-бар активных SKU на странице Unit.',
    category: 'feature',
    defaultValue: false,
    envGuard: isDevEnvironment,
    ticket: '!428, !437, !451, !453',
  },
} as const satisfies Record<string, FeatureFlagDefinition>;

export type FeatureFlagKey = keyof typeof FLAG_REGISTRY;

export type PageFeatureFlagKey = {
  [K in FeatureFlagKey]: (typeof FLAG_REGISTRY)[K] extends FeatureFlagDefinitionPage ? K : never;
}[FeatureFlagKey];

export const PAGE_FLAG_REGISTRY = Object.fromEntries(
  Object.entries(FLAG_REGISTRY).filter(([, def]) => def.category === 'page'),
) as Record<PageFeatureFlagKey, FeatureFlagDefinitionPage>;

export const PAGE_FLAG_KEYS = Object.keys(PAGE_FLAG_REGISTRY) as PageFeatureFlagKey[];

export const getDefaultFlags = (): Record<string, boolean> =>
  Object.values(FLAG_REGISTRY).reduce(
    (acc, def) => {
      acc[def.key] = def.defaultValue;

      return acc;
    },
    {} as Record<string, boolean>,
  );

export const isValidFlagKey = (key: string): boolean =>
  Object.values(FLAG_REGISTRY).some((def) => def.key === key);

export const matchesRoutePattern = (pathname: string, routePattern: string): boolean =>
  pathname === routePattern || pathname.startsWith(`${routePattern}/`);
