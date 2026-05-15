# Фича-флаги

Система управления доступностью разделов и функций. Флаги хранятся в JSON-файле на сервере и управляются через админку `/admin/feature-flags`.

## Структура (FSD)

```
src/features/feature-flags/
  model/
    registry.ts       — единый реестр флагов (маршруты, sidebar, enabledPages)
    store.ts          — Zustand-стор
    types.ts
  lib/
    storage.server.ts — чтение/запись JSON (только сервер)
    access.server.ts  — проверка admin ID (только сервер)
    resolvePageEnabled.ts
    getFlagForPath.ts
    middleware-routes.ts
  hooks/
    useFeatureFlag.ts
    useSidebarNavigation.ts  — фасад для Sidebar
    useCanAccessFeatureFlagsAdmin.ts
  ui/
    FeatureGate.tsx
    PageGuard.tsx
    FeatureFlagLoader.tsx
  config/
    sidebar-icons.tsx
    sidebar-routes.ts

src/app/internal/feature-flags/
  route.ts                    — GET/PATCH
  admin-access/route.ts       — проверка доступа к админке

src/app/admin/feature-flags/
  page.tsx

data/
  feature-flags.default.json  — дефолтные значения (коммитится)
  feature-flags.json          — рантайм-состояние (gitignored)
```

## Прод: хранение и инфраструктура

- Состояние флагов пишется в `data/feature-flags.json` на диске контейнера.
- **Обязательно:** persistent volume на `/app/data` в K8s/Docker.
- При **нескольких репликах** файловое хранилище не синхронизируется между подами — нужен перенос state на бэкенд (отдельная задача).
- Редеплой без volume сбрасывает рантайм-значения к `feature-flags.default.json`.

## Env

| Переменная                | Где               | Назначение                                                   |
| ------------------------- | ----------------- | ------------------------------------------------------------ |
| `FEATURE_FLAGS_ADMIN_IDS` | **только сервер** | ID пользователей с доступом к PATCH и админке (`1, 42, 100`) |

Не используй `NEXT_PUBLIC_` для admin IDs — список не должен попадать в клиентский бандл. Клиент проверяет доступ через `GET /internal/feature-flags/admin-access`.

## Lifecycle флагов

1. При добавлении флага укажи `ticket` в registry (ключ задачи).
2. После 100% rollout и стабилизации — удалить флаг из registry и код, использующий его.
3. Не оставляй «мертвые» флаги без задачи — раз в квартал ревью registry.

## Как добавить фичу (элемент внутри страницы)

### 1. Зарегистрировать флаг в `model/registry.ts`

```ts
FEAT_EXPORT_XLSX: {
  key: 'feat.export-xlsx',
  label: 'Экспорт XLSX',
  description: 'Кнопка экспорта в Excel на странице Unit',
  category: 'feature',
  defaultValue: true,
  ticket: 'SW-1234',
},
```

### 2. Использовать в компоненте

```tsx
import { useFeatureFlag, FeatureGate } from '@/features/feature-flags';

const showExport = useFeatureFlag('FEAT_EXPORT_XLSX');

<FeatureGate flag="FEAT_EXPORT_XLSX" fallback={<p>Недоступно</p>}>
  <ExportButton />
</FeatureGate>;
```

Флаг автоматически появится в админке в категории «Фичи».

## Как добавить страницу

### 1. Одна запись в `model/registry.ts`

Для страницы укажи `routePattern`, `envGuard` (из `config/page-env-guards.ts`) и `sidebar`:

```ts
PAGE_TARIFFS: {
  key: 'page.tariffs',
  label: 'Тарифы',
  description: 'Раздел Тарифы',
  category: 'page',
  defaultValue: false,
  routePattern: '/tariffs',
  envGuard: PAGE_ENV_GUARDS.Unit, // или новый guard в page-env-guards.ts
  sidebar: { /* ... */ },
},
```

Из registry автоматически:

- маршрут в `PageGuard` (`getPageFlagKeyForPath`);
- пункты в Sidebar (`useSidebarNavigation`);
- matcher и protected routes в `middleware`.

Для разделов вне registry (например, вкладка «Тарифы» в настройках) — `ENABLED_PAGES` в `shared/guards/enabledPages.ts`.

### 2. Иконка sidebar

Если нужна новая иконка — добавь `iconId` в `model/types.ts` и маппинг в `config/sidebar-icons.tsx`.

### 3. Маршрут в sidebar

Если страница с рабочей ссылкой — добавь `routeKey` в `model/types.ts` (`SidebarRouteKey`) и builder в `config/sidebar-routes.ts`.

Готово: флаг в админке, sidebar, guard и middleware синхронизированы из registry.

## Управление

- Админка: `/admin/feature-flags`
- Изменения применяются без редеплоя (при сохранённом volume)
- Импорт: `@/features/feature-flags` (старый `@/shared/lib/feature-flags` — re-export, deprecated)
