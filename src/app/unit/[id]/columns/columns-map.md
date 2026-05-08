# Карта колонок: название → поле

## Основные колонки

| Название (RU) | Поле                                      |
| ------------- | ----------------------------------------- |
| Товар         | `title` (accessor: `subjectName + title`) |
| Теги          | `tags`                                    |

---

## Операционные затраты и логистика

| Название (RU)                       | Поле                         |
| ----------------------------------- | ---------------------------- |
| Закупка                             | `sebesRub`                   |
| Маркировка                          | `markirovkaRub`              |
| % МП (финотчет)                     | `percMp`                     |
| ДхШхВ упаковки, см                  | `dimensions`                 |
| Литраж, л                           | `volume`                     |
| Логистика МП с % выкупа (расчетная) | `logisticPlanWithBuyoutPerc` |
| Логистика МП с % выкупа (финотчет)  | `deliveryMpWithBuyoutRub`    |
| Хранение в день (расчетное)         | `perDayStorageFeeCalc`       |
| Хранение в день (финотчет)          | `perDayStorageFeeReport`     |
| Оборач., дней                       | `turnover`                   |
| Хранение, итог                      | `hranenieRub`                |
| Эквайринг, %                        | `acquiringPerc`              |
| Эквайринг, средний 30Д              | `acquiringRub`               |
| Приёмка, средний коэфф. 90Д         | `priemkaCoefficient`         |
| Базовая приёмка 1 л                 | `priemkaBaseL`               |
| Приёмка 1 шт, средний 90Д           | `priemkaRub`                 |

---

## Ключевые финансовые метрики

| Название (RU)       | Поле                     |
| ------------------- | ------------------------ |
| Процент выкупа 30Д  | `buyoutPercent`          |
| Процент выкупа ниша | `buyoutPercentSpecial`   |
| Налог, %            | `tax`                    |
| НДС, %              | `vatPerc`                |
| Налог, итого (%)    | `taxTotalPerc`           |
| Налог, итого (руб)  | `taxTotalRub`            |
| Доп. расходы        | `additionalCosts`        |
| Цена до СПП         | `discountedPrice`        |
| СПП                 | `spp`                    |
| Цена с СПП          | `discountedPriceWithSpp` |

---

## Итоговые финансы до ДРР

Группа: `final-finances-without-crr`

| Название (RU) | Поле                 |
| ------------- | -------------------- |
| Расходы       | `expensesWithoutAdv` |
| Прибыль       | `profitWithoutAdv`   |
| Маржа         | `margWithoutAdv`     |
| ROI           | `roiWithoutAdv`      |
| На Р/С        | `forPayWithoutAdv`   |

---

## Расчет расходов на РК

Группа: `advertising-expenses-calculation`

| Название (RU) | Поле              |
| ------------- | ----------------- |
| ДРР, %        | `drr`             |
| Цена заказа   | `orderPromoPrice` |
| Цена выкупа   | `costPerBuyout`   |

### Расчет итоговых финансов c ДРР

Группа: `crr-total-calculation`

| Название (RU) | Поле              |
| ------------- | ----------------- |
| Расходы       | `expensesWithAdv` |
| Прибыль       | `profitWithAdv`   |
| Маржа         | `margWithAdv`     |
| ROI           | `roiWithAdv`      |
| На Р/С        | `forPayWithAdv`   |

---

## Конверсии карточки 14Д

Группа: `expenses-14d`

| Название (RU)       | Поле              |
| ------------------- | ----------------- |
| CTR                 | `ctrSearch`       |
| Конв. в корз, %     | `clickToCart`     |
| Конв. в заказ, %    | `cartToOrder`     |
| CR карточки         | `clickToOrder`    |
| Кликов на 1 корзину | `clicksPerCart`   |
| Кликов на 1 заказ   | `clicksPerOrder`  |
| Кликов на 1 выкуп   | `clicksPerBuyout` |
| Показов на 1 выкуп  | `showsPerBuyout`  |
| Процент рекламы     | `promoPerc`       |

---

## Расчёт максимум

Группа: `accounting-maximum`

| Название (RU)      | Поле            |
| ------------------ | --------------- |
| Макс CPM           | `maxCpm`        |
| Макс цена клика    | `maxCpc`        |
| Макс. цена корзины | `maxCartPrice`  |
| Макс. цена заказа  | `maxOrderPrice` |
| Макс. ДРР          | `maxDrr`        |

---

## Расчёт по Марже до ДРР

Группа: `margin-calculation-without-crr`

| Название (RU)     | Поле                            |
| ----------------- | ------------------------------- |
| Жел. маржа до ДРР | `margWithoutDrrTargetMarg`      |
| Цена до СПП       | `margWithoutDrrPriceWithoutSpp` |
| Цена с СПП        | `margWithoutDrrPriceWithSpp`    |
| Прибыль           | `margWithoutDrrProfit`          |
| ROI               | `margWithoutDrrRoi`             |

---

## Расчет по Марже с ДРР

Группа: `margin-calculation-with-crr`

| Название (RU)    | Поле                    |
| ---------------- | ----------------------- |
| Жел. маржа с ДРР | `margWithDrrTargetMarg` |
| Нужный ДРР       | `margWithDrrCurrentDrr` |
| Макс CPM         | `margWithDrrMaxCpm`     |
| Макс цена клика  | `margWithDrrMaxCpc`     |

---

## Расчёт по ДРР

Группа: `crr-calculation`

| Название (RU)   | Поле        |
| --------------- | ----------- |
| Жел. ДРР        | `drrTarget` |
| Маржа           | `drrMarg`   |
| Макс CPM        | `drrMaxCpm` |
| Макс цена клика | `drrMaxCpc` |
