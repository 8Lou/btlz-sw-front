# Entry Points: миграция на checklist-стиль

## Цель

Привести страницу «Точки входа» (`src/app/entry-points/[id]/`) к архитектурному
паттерну `src/app/checklist/[id]/`:

- декларативная конфигурация колонок через `ColumnDef<EntryPointsRow>` и
  модули `blocks/<name>/index.tsx` + `composeColumns` / `composeSections`;
- общие форматтеры из `@/utils/format` (без локальных дублей);
- общие цветовые шкалы из `@/shared/ui/table/cells/colorScale`
  (без локальных `lib/cellStyles.ts`);
- DTO-моки с уже посчитанными `gradientValue` / `state`-полями (бэк = единый
  источник правды по `CALCULATIONS_BACKEND.md`);
- ничего не считаем на клиенте: `useGradientMaxes` уходит, max'ы / нормализации
  приходят с бэка.

## Принципы

1. Дизайн страницы (три карточки: «Источник», «Группировка по фильтрам»,
   «Товары») — **сохраняем**. Поэтому используем три отдельных
   `useReactTable<EntryPointsRow>` инстанса с одним и тем же набором колонок,
   но разными данными и разными `leftCell`-обёртками.
2. Все числовые поля строки приходят как:
   ```ts
   interface MetricCell {
     value: number | null;
     gradientValue?: number; // 0..1, нормализовано бэком
   }
   ```
   Это позволяет фронту брать `value` для форматирования и `gradientValue`
   для подачи в `COLOR_SCALES.*` без агрегаций.
3. Условные стили (`% РК`, `Цена > MAX`) выражаются как enum-поля состояния
   (`adPercentState`, `clicksPriceState`, …), которые тоже приходят с бэка.
   На фронте — только `match enum → className`.
4. Цветовые шкалы регистрируются в `colorScale.tsx` под именами
   `entryPointsShare`, `entryPointsPotential`, `entryPointsMargin`,
   `entryPointsDrr` — и переиспользуются всеми блоками.
5. Группировка `Реклама / Маржа / Показы / Клики / Корзины / Заказы /
Конверсии / Потенциал` собирается через `columnHelper.group(...)`,
   как в checklist.

## Структура папки (целевая)

```
src/app/entry-points/[id]/
  page.tsx                          ← LayoutTablePage + Toolbar + EntryPointsTable
  page.module.scss
  api/
    entry-points.api.ts             ← заглушка-реэкспорт под будущий бэк
  model/
    entryPointsTypes.ts             ← DTO + EntryPointsRow + state-enums
    useEntryPointsStore.ts          ← (опционально) zustand для выбранного nmId/reports
  blocks/
    index.ts                        ← composeColumns, composeSections, BLOCKS
    types.ts                        ← EntryPointsTableBlock<TRow>
    advertising/index.tsx           ← 7 колонок: spent, adImpressions, ..., drrz
    margin/index.tsx                ← 2 колонки: marginPercent, marginRub
    impressions/index.tsx           ← 2 колонки
    clicks/index.tsx                ← 5 колонок
    bags/index.tsx                  ← 5 колонок
    orders/index.tsx                ← 5 колонок
    conversions/index.tsx           ← 2 колонки
    potential/index.tsx             ← 1 колонка
  lib/
    cellRenderers.tsx               ← общие renderXxx для всех блоков
    cellMeta.ts                     ← константы meta (классы хедеров/ячеек)
  ui/
    EntryPointsTable.tsx            ← оркестратор трёх react-table
    EntryPointsProductPicker.tsx    ← без изменений
    UploadFileModal.tsx             ← без изменений
    ReportsDropdown.tsx             ← без изменений
    SourceCardLeftCell.tsx          ← левая «карточка товара»
    FilterCardLeftCell.tsx          ← левая «группировка по фильтрам»
    ProductsCardLeftCell.tsx        ← маленькая карточка товара в строке
  mocks.ts                          ← новые DTO-моки, // TEMP: имитирует ответ бэка
```

## Что удаляется

- `lib/format.ts` → используем `@/utils/format`.
- `lib/cellStyles.ts` → используем `COLOR_SCALES.*`.
- `lib/useEntryPointsSort.ts` → встроенная сортировка react-table.
- `lib/useGradientMaxes.ts` → расчёт уходит на бэк.
- `ui/MetricRow.tsx` → заменяется ColumnDef + `flexRender`.
- `ui/StickyHeader.tsx` → собирается из `table.getHeaderGroups()`.
- `ui/ColGroup.tsx` → ширины задаются через `column.getSize()` / `meta`.
- `ui/TableCard.tsx` → перенесено в `EntryPointsTable.tsx` как локальная разметка.
- `ui/FilterDimensionSelect.tsx` → переезжает в `FilterCardLeftCell.tsx`.

## Этапы

### Этап 1. Подготовка типов и моков (текущая ветка)

- [x] Зафиксировать DTO-формат с `MetricCell` и state-полями в
      `model/entryPointsTypes.ts`.
- [x] Переписать `mocks.ts` под новый формат, посчитать `gradientValue` и
      state-поля внутри моков, поставить маркер
      `// TEMP: имитирует ответ бэка, после интеграции — убрать`.
- [x] Прокинуть новые типы в существующие компоненты, оставив их работающими
      на промежуточном слое-адаптере (необязательно, если большой риск регресса).

### Этап 2. Цветовые шкалы

- [x] Расширить `COLOR_SCALES` в `colorScale.tsx`:
      `entryPointsShare`, `entryPointsPotential`, `entryPointsMargin`,
      `entryPointsDrr`. Локальные `lib/cellStyles.ts` помечаем deprecated.

### Этап 3. Блоки колонок

- [x] Создать `blocks/types.ts` (по аналогии с `checklist/blocks/types.ts`).
- [x] Завести 8 блоков: `advertising`, `margin`, `impressions`, `clicks`,
      `bags`, `orders`, `conversions`, `potential`.
- [x] `blocks/index.ts`: `composeColumns(blocks)` + `BLOCKS` массив.
- [x] Все ячейки рендерятся через общие helpers из `lib/cellRenderers.tsx`,
      используют `formatCurrencyRubNullable` / `formatFractionPercentNullable`
      / `formatNumberNullable` из `@/utils/format`.

### Этап 4. Таблица

- [x] Переписать `EntryPointsTable.tsx`: три `useReactTable` инстанса
      (source / filter / products) с общими ColumnDef'ами.
- [x] `leftCell` — отдельная sticky-колонка-`display` или внешний flex-обёртка
      (выбрать одно).
- [x] Sticky `source`-колонка остаётся через CSS pinning.
- [x] Сортировка — встроенная (`getSortedRowModel`, `enableSorting: true`)
      только для productsTable.

### Этап 5. Toolbar и страница

- [x] `page.tsx` остаётся как сейчас (LayoutTablePage + Toolbar + Table).
- [x] При необходимости вынести верхний toolbar (Reports + Upload) в
      `ui/EntryPointsTableToolbar.tsx` по примеру `ChecklistTableToolbar`.

### Этап 6. Удаление legacy

- [x] Удалить `MetricRow`, `StickyHeader`, `ColGroup`, `TableCard`,
      `FilterDimensionSelect`, `useEntryPointsSort`, `useGradientMaxes`,
      `lib/format.ts`, `lib/cellStyles.ts`.
- [x] Удалить SCSS-переменные-дубли (`$gray-*`, `$bg-*`) в
      `EntryPointsTable.module.scss`, перевести цвета на `var(--color-*)`.

## Связь с правилами

- `CODE_STYLE.md`: декомпозиция блоков и общих helpers, `handleX`-обработчики
  (уже соблюдено в pre-step).
- `CALCULATIONS_BACKEND.md`: после миграции **на клиенте не остаётся ни одной
  арифметической операции над доменными числами** — `gradientValue` приходит
  готовым, state-enum'ы — тоже. Маркер `// TEMP:` остаётся только в `mocks.ts`,
  имитирующих бэк-ответы.
- `BRANCH_PER_CHANGE.md`: миграция выполняется в той же ветке
  `feat/entry-points-preview` по решению автора задачи. Объём ветки превышает
  лимит 1000 строк из `NEW_TASK.md` — это согласовано отдельно.
- `MR_DIALOG.md`: при создании MR в описании указать «Контекст диалога»
  - «Паспорт прототипа», особенно отметить мок-DTO и план переноса на бэк.

## Открытые вопросы

1. Бэк-контракта пока нет — мок-DTO сделаны под предположения. После появления
   контракта потребуется адаптер DTO ↔ EntryPointsRow.
2. Показы/Клики/… без `Σ` (`summary`) на хедере — в checklist это есть
   (`renderSummaryHeader`), но в текущем дизайне entry-points в шапке только
   текст. Пока не добавляем.
3. Выбор источника / фильтрация по dimension'ам пока не имеет эффекта на
   данные — это превью. После интеграции с бэком dimension передаётся в API
   и таблица перерисовывается.
