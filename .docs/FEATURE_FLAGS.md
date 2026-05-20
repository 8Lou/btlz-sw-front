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

# Feature Flags — три уровня доступа к страницам

Каждый **page-флаг** в [model/registry.ts](../src/features/feature-flags/model/registry.ts) проходит через **два слоя**:

1. **Значение флага** — `feature-flags.default.json` или runtime-файл `feature-flags.json` (правится админкой `/admin/feature-flags`).
2. **`envGuard`** — статическое ограничение по env/workspace из [config/page-env-guards.ts](../src/features/feature-flags/config/page-env-guards.ts). **Админкой не переопределяется.**

Итог: `pageEnabled = flagValue && envGuard(workspaceId)` ([lib/resolvePageEnabled.ts](../src/features/feature-flags/lib/resolvePageEnabled.ts)).

Для **feature-флагов** (`category: 'feature'`) envGuard'а нет — работает только значение флага.

---

## Список 1. Открыто во всех env (`isAllEnabled`)

В **dev + qa + prod** управляется только значением флага. Если флаг `true` — страница видна всем.

| Страница     | Ключ флага      |
| ------------ | --------------- |
| РНП          | `page.rnp`      |
| Unit         | `page.unit`     |
| Планирование | `page.planning` |

### Как включить для всех

В `data/feature-flags.default.json`:

```json
"page.rnp": true
```

либо через админку (`/admin/feature-flags` → «Включено»). Работает во всех окружениях.

### Как выключить для всех

```json
"page.rnp": false
```

либо в админке — «Выключено».

---

## Список 2. В проде только для whitelist workspaces (`isAllowedWorkspaceOnProd`)

В **dev/qa** — управляется только значением флага. В **prod** дополнительно проверяется, что `workspaceId` входит в `NEXT_PUBLIC_ALLOWED_WORKSPACE_IDS`.

| Страница        | Ключ флага            |
| --------------- | --------------------- |
| Чек-лист        | `page.checklist`      |
| Раздачи         | `page.promotions`     |
| Джем            | `page.jam`            |
| Внешние расходы | `page.external-costs` |

### Как открыть для всех (включая prod)

`envGuard` уже не блокирует — но **только если workspace в whitelist**. Чтобы открыть **всем** в prod, нужно либо:

- сменить guard страницы на `isAllEnabled` в [config/page-env-guards.ts](../src/features/feature-flags/config/page-env-guards.ts), либо
- расширить `NEXT_PUBLIC_ALLOWED_WORKSPACE_IDS` до нужных workspaces.

### Как открыть только для whitelist workspaces в prod

1. В `.env` (или env прод-окружения):

   ```
   NEXT_PUBLIC_ALLOWED_WORKSPACE_IDS=123,456,789
   ```

2. Значение флага = `true` в `feature-flags.default.json` или в админке:

   ```json
   "page.jam": true
   ```

3. Готово: пользователи с `workspaceId ∈ {123, 456, 789}` видят страницу, остальные — нет.

### Как выключить

```json
"page.jam": false
```

или в админке — «Выключено». Скрывает страницу для всех, даже для whitelist.

---

## Список 3. Только dev (`isDevEnvironment`)

В **prod и qa** страница **жёстко закрыта**, даже если флаг включён в админке. Работают только при `NEXT_PUBLIC_ENV=development`.

| Страница                    | Ключ флага                    |
| --------------------------- | ----------------------------- |
| Сводный чек-лист            | `page.consolidated-checklist` |
| ОпиУ                        | `page.opiu`                   |
| Фин отчёт SKU               | `page.fin-report-sku`         |
| Акции                       | `page.stock`                  |
| Отчёт Telegram              | `page.telegram-report`        |
| **Точки входа**             | `page.entry-points`           |
| Планирование: План действий | `page.planning.actions`       |

### Как включить в dev

```json
"page.entry-points": true
```

либо «Включено» в админке (на dev-окружении).

### Как открыть в prod

**Через админку — нельзя.** В админке кнопка работает, значение сохранится, но `envGuard` всё равно вернёт `false` и страница не отрисуется.

Чтобы выпустить в прод:

1. В [config/page-env-guards.ts](../src/features/feature-flags/config/page-env-guards.ts) сменить guard:
   - на `isAllEnabled` — открыть всем;
   - на `isAllowedWorkspaceOnProd` — открыть whitelist (см. Список 2).
2. Влить изменение в `dev`, выкатить в прод.
3. Дальше — включать через `feature-flags.default.json` или админку.

### Как выключить

```json
"page.entry-points": false
```

либо в админке. На dev — скрывает. В prod уже скрыто guard'ом.

---

## Feature-флаги (без envGuard)

`category: 'feature'`. Не зависят от env, управляются только значением флага.

| Фича                          | Ключ                             |
| ----------------------------- | -------------------------------- |
| РНП: План действий            | `feat.rnp.action-plan`           |
| РНП: Лог действий             | `feat.rnp.action-log`            |
| РНП: Критичность из чек-листа | `feat.rnp.checklist-criticality` |
| РНП: Недельные саммари        | `feat.rnp.weekly-summary`        |
| Джем: План действий           | `feat.jam.action-plan`           |

Включаются/выключаются в `feature-flags.default.json` или через админку. Работают во всех env одинаково.

---

## Памятка по файлам и переменным

- [data/feature-flags.default.json](../data/feature-flags.default.json) — стартовое состояние, версионируется в git.
- `data/feature-flags.json` — runtime-overrides из админки, **не** в git (`.gitignore`).
- [model/registry.ts](../src/features/feature-flags/model/registry.ts) — реестр всех флагов: `key`, `defaultValue`, `envGuard`, sidebar-настройки.
- [config/page-env-guards.ts](../src/features/feature-flags/config/page-env-guards.ts) — привязка страниц к env/workspace-ограничениям.
- [lib/storage.server.ts](../src/features/feature-flags/lib/storage.server.ts) — порядок чтения: `feature-flags.json` → `feature-flags.default.json` → defaults из registry.
- `NEXT_PUBLIC_ENV` — `development` / `qa` / `production`.
- `NEXT_PUBLIC_ALLOWED_WORKSPACE_IDS` — список workspaces через запятую, на которые действует `isAllowedWorkspaceOnProd`.

---

## Типовые сценарии

### «Открыть страницу X для всех в прод»

1. Найди страницу в одном из трёх списков.
2. Если она в Списке 1 — просто включи флаг в админке/JSON.
3. Если в Списке 2 — добавь нужные workspace в `NEXT_PUBLIC_ALLOWED_WORKSPACE_IDS`, либо смени guard на `isAllEnabled`.
4. Если в Списке 3 — смени guard на `isAllEnabled` в коде, выкати, потом включай флагом.

### «Открыть страницу X только для пилотных клиентов»

1. Guard страницы должен быть `isAllowedWorkspaceOnProd` (Список 2). Если он `isDevEnvironment` — измени на `isAllowedWorkspaceOnProd`.
2. Добавь их `workspaceId` в `NEXT_PUBLIC_ALLOWED_WORKSPACE_IDS`.
3. Включи флаг в админке или JSON.

### «Скрыть страницу со всех в прод, оставить на dev»

1. Guard = `isDevEnvironment` (Список 3) — после деплоя в проде страница исчезнет автоматически.
2. На dev включи флаг в JSON/админке.

### «Выключить фичу feat.\* для всех»

В админке или `feature-flags.default.json`: `"feat.xxx": false`. envGuard'а у feature-флагов нет — отключение действует во всех env.
