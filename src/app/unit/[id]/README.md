# Страница Unit-экономики (`/unit/[id]`)

## Описание для клиента

Таблица финансовых показателей по каждому товару кабинета WB. Каждая строка — один товар (nmId).

| Группа колонок                 | Содержимое                                                                      |
| ------------------------------ | ------------------------------------------------------------------------------- |
| Информация о товаре            | Фото, название, артикул WB, артикул продавца, теги, категория                   |
| Операционные расходы           | Себестоимость, маркировка, комиссия МП, логистика, хранение, приёмка, эквайринг |
| Основные финансовые показатели | % выкупа, налог, цена до/с СПП                                                  |
| Итоговые финансы (без рекламы) | Расходы, прибыль, маржа, ROI, поступление на р/с                                |
| Расчёт рекламных расходов      | ДРР, стоимость заказа, расходы/прибыль/маржа/ROI с рекламой                     |
| Конверсии карточки (14 дней)   | CTR, клик→корзина, корзина→заказ, клик→заказ, % рекламы                         |
| Максимальные значения          | Макс. CPM, CPC, цена за корзину/заказ, макс. ДРР                                |
| Расчёт по марже без ДРР        | Целевая маржа → цена и прибыль без рекламы                                      |
| Расчёт по марже с ДРР          | Целевая маржа → нужный ДРР, макс. CPM/CPC                                       |
| Расчёт по ДРР                  | Целевой ДРР → маржа и макс. CPM/CPC                                             |

**Действия:** фильтрация (nmId, артикул, бренд, категория, теги, склейки), сортировка по одному полю, управление видимостью колонок, импорт/экспорт Excel, удаление строк.

---

## Техническая структура

### Файловая структура

```
src/app/unit/[id]/
├── page.tsx                        # Точка входа, оркестрация состояния
├── columns/                        # Определения колонок TanStack Table (см. columns/README.md)
│   ├── index.tsx
│   ├── utils.tsx                   # columnHelper, separator, цвета
│   └── <groupName>.tsx             # Группы колонок
├── model/
│   ├── UnitRow.ts                  # Тип строки таблицы
│   ├── filter.types.ts             # frontFilters, filterFields, frontSort
│   ├── dataContext.ts              # UnitDataContext
│   ├── tableHooks.ts               # useUnitTableData — загрузка и пагинация
│   ├── useSkuItems.ts
│   ├── useUnitCalcWatch.ts         # Обработка WebSocket-статусов пересчёта
│   ├── useUnitDelete.ts
│   ├── useUnitImport.ts
│   └── useUnitFilterOptions.ts
└── ui/
    ├── UnitTable.tsx
    ├── ExpenseAccountingRow.tsx
    ├── CalcErrorsModal.tsx
    ├── ExpenseAccountingStatusBadge/
    ├── filters/
    ├── ItemColumn/
    ├── SearchCell/
    └── UnitEditableCell/
```

### Управление состоянием

| Состояние         | Хук                                                       |
| ----------------- | --------------------------------------------------------- |
| Данные таблицы    | `useUnitTableData`                                        |
| Фильтры           | `useTableFilters`                                         |
| Опции фильтров    | `useUnitFilterOptions`                                    |
| Сортировка        | `useSingleSorting`                                        |
| Видимость колонок | `useTableColumnsVisibility` (localStorage, ключ `'unit'`) |
| Импорт            | `useUnitImport`                                           |
| Удаление          | `useUnitDelete`                                           |
| Пересчёт          | `useUnitCalcSignal` + `useUnitCalcWatch`                  |

### Контексты

> **TODO**: Постепенно переходим на Zustand. `BaseTableProvider`, `UnitDataContext`, `TableContext` — кандидаты на замену.

```
LayoutTablePage
└── BaseTableProvider           # importUnitData, selectedCabinetSid
    └── UnitDataContext         # unitData, filterFields, totalData, updateRow, patchRow
        └── TableContext        # tableRef
```

### Загрузка данных (`useUnitTableData`)

- Первичная загрузка: 20 строк, сброс при изменении фильтров/сортировки/кабинета
- Догрузка (`enrichPageData`): +20 строк по скроллу, дедупликация по `nmId`
- Race condition: защита через `requestIdRef`
- API: `getUnitData(workspaceId, [sid], from, to, filters, sort)`

**Ревалидация** реализована через boolean-toggle (`revalidationFlag`): при изменении значения хук перезапускает запрос. `handleTagsChange` тригерит двойную ревалидацию — и данных таблицы, и опций фильтров (`filterFieldsRevalidationFlag`).

**`selectedCabinetSid`** — SID кабинета WB, по которому фильтруются данные. Хранится в `BaseTableProvider`, передаётся в запрос как `[sid]`.

### Импорт / Экспорт

- **Импорт**: `useUnitImport` → `importUnitData({ workspaceId, headers, rows })`
- **Экспорт**: `exportToExcel` + `useExpenseAccountingHistory`. Экспортируется историческая выборка из `useExpenseAccountingHistory`, **не текущие строки таблицы** — фильтры на экспорт не влияют.

### Пересчёт expense accounting (WebSocket)

1. `useUnitCalcSignal([workspaceId])` — подписка на статус пересчёта
2. `useUnitCalcWatch` — при `DONE` делает HTTP-запрос за данными строки, применяет через `patchRow`
3. При `SKIPPED` / `FAILED` — показывает `CalcErrorsModal`

### Калькуляторные поля (WB-Calculator)

Заполняются при редактировании ячеек `UnitEditableCell`, WebSocket не задействован.

Поля-триггеры: `drrTarget`, `drr`, `margWithoutDrrTargetMarg`, `margWithDrrTargetMarg`.

1. Пользователь вводит значение → `useWbCalculatorHandler(columnId)` выбирает mutation-хук
2. HTTP-запрос в WB-Calculator: `{ nmId, <field>: value }`
3. Ответ → `updateRow({ ...original, ...res })`

### Особые поля `UnitRow`

- `workspaceId`, `basket` — присутствуют в типе, но не приходят с бэка (TODO)
- Поля калькуляторов (`drr`, `margWith*` и др.) — не приходят с бэка, заполняются через WB-Calculator
