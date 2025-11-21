import { Row } from '@/components/table/types/types';
import ItemColumn from './Columns/ItemColumn/ItemColumn';
import TagsCell from '@/app/unit/new-unit/Columns/TagsCell/TagsCell';
import SearchStringCell from '@/app/unit/new-unit/Columns/SearchStringCell';

const headerCellsBgs = ['#F1F1F4', '#DBDFE9', '#DEF0FF', '#FFFAEC', '#F4ECFF', '#FFF0EC'];
const cellsBgs = ['#F9F9F9', '#F1F1F4', '#EDF6F0'];

// Расчет расходов на РК
const rk_head = '#DEF0FF';
const rk_group_name = 'Расчет расходов на РК';
const rk = [
  {
    title: 'ДРР, %',
    id: 'drr',
    width: 120,

    tooltipText: 'Расчетный ДРР, при котором вы получите желаемую маржу товара',
    groupId: rk_group_name,
    groupColor: '',
    headCellBg: rk_head,
    // customRender: (row: Row) => percentsRender(row.tags)
  },
  {
    title: 'Цена заказа',
    id: 'orderPromoPrice',
    width: 150,

    tooltipText: 'Расчетная стоимость 1 заказа с учетом заданного размера ДРР, %',
    groupId: rk_group_name,
    groupColor: '',
    headCellBg: rk_head,
    cellBg: cellsBgs[1],
    // customRender: (row: Row) => percentsRender(row.tags)
  },
  {
    title: 'Цена выкупа',
    id: 'costPerBuyout',
    width: 150,

    tooltipText: 'Расчетная стоимость 1 выкупа с учетом заданного размера ДРР, %',
    groupId: rk_group_name,
    groupColor: '',
    headCellBg: rk_head,
    cellBg: cellsBgs[1],
    // customRender: (row: Row) => percentsRender(row.tags)
  },
];

const calcColors_3 = {
  good: '#85DFA3',
  bad: '#FF688C',
  warning: '#D8FAE3',
};

export const formatingColors = [
  '#FF688C',
  '#FF88A5',
  '#FFB4C6',
  '#FFB4C6',
  '#D8FAE3',
  '#FFBFA7',
  '#FF956E',
  '#B1E6C2',
  '#B1E6C2',
  '#45ce8a',
  '#85DFA3',
];

// Расчет итоговых финансов c ДРР
const finances_rk_group_name = 'Расчет итоговых финансов c ДРР';
const finances_rk = [
  {
    title: '[Итоговые финансы с ДРР] Расходы',
    id: 'expensesWithAdv',
    width: 150,

    tooltipText: 'Стоимость всех расходов на 1 ед. товара',
    groupId: finances_rk_group_name,
    groupColor: '',
    headCellBg: rk_head,
    cellBg: cellsBgs[1],
    // customRender: (row: Row) => percentsRender(row.tags)
  },
  {
    title: '[Итоговые финансы с ДРР] Прибыль',
    id: 'margWithoutDrrProfit',
    width: 150,

    tooltipText: 'Расчетная прибыль на 1 ед. товара',
    groupId: finances_rk_group_name,
    groupColor: '',
    headCellBg: rk_head,
    cellBg: cellsBgs[1],
    // customRender: (row: Row) => percentsRender(row.tags)
  },
  {
    title: '[Итоговые финансы с ДРР] Маржа',
    id: 'drrMarg',
    width: 100,

    tooltipText:
      'Расчетная маржинальность с учетом всех расходов на ВБ по UNIT экономике, по средней цене до СПП',
    groupId: finances_rk_group_name,
    groupColor: '',
    headCellBg: rk_head,
    isCalcColor: (row: Row) => {
      const value = Number(row.drrMarg);
      if (value < 10) {
        return calcColors_3.bad;
      }
      if (value >= 10 && value < 15) {
        return calcColors_3.warning;
      }
      if (value >= 15 && value < 25) {
        return calcColors_3.good;
      }
    },
    // customRender: (row: Row) => percentsRender(row.tags)
  },
  {
    title: '[Расчет итоговых финансов c ДРР] ROI',
    id: 'roiWithAdv',
    width: 100,
    tooltipText:
      'ROI («Return On Investment», возврат инвестиций) — коэффициент рентабельности инвестиций, который помогает рассчитать окупаемость вложений в проект. \n',
    groupId: finances_rk_group_name,
    groupColor: '',
    headCellBg: rk_head,
    isCalcColor: (row: Row) => {
      const value = Number(row.roiWithAdv);
      if (value < 36) {
        return calcColors_3.bad;
      }
      if (value >= 35 && value < 70) {
        return calcColors_3.warning;
      }
      if (value >= 70 && value < 120) {
        return calcColors_3.good;
      }
    },
    // customRender: (row: Row) => percentsRender(row.tags)
  },
  {
    title: '[Итоговые финансы с ДРР] На Р/С',
    id: 'forPayWithAdv',
    width: 150,

    tooltipText: 'Расчет ожидаемой суммы поступления на расчетный счет с продажи 1 ед. товара',
    groupId: finances_rk_group_name,
    groupColor: '',
    headCellBg: rk_head,
    cellBg: cellsBgs[2],
    // customRender: (row: Row) => percentsRender(row.tags)
  },
];

export const columns = [
  /**/
  {
    title: 'Товар',
    id: 'item',
    width: 250,
    groupId: '',
    groupColor: '',
    headCellBg: headerCellsBgs[0],
    customRenderValue: (row: Row) => `${row.subjectName}, ${row.title}`,
    customRender: (row: Row) => {
      return <ItemColumn row={row} />;
    },
    fieldForSort: 'product',
    cellBg: cellsBgs[0],
  },
  {
    title: 'SKU',
    id: 'nmId',
    width: 150,

    tooltipText: '',
    groupId: '',
    groupColor: '',
    headCellBg: headerCellsBgs[0],
    cellBg: cellsBgs[0],
  },
  {
    title: 'Теги',
    id: 'tags',
    width: 150,

    tooltipText: '',
    groupId: '',
    groupColor: '',
    headCellBg: headerCellsBgs[0],
    customRender: (row: Row) => {
      return <TagsCell row={row} />;
    },
  },
  /**/
  /**/
  {
    title: '% поиска',
    id: 'searchPercent',
    width: 150,
    tooltipText: '',
    groupId: '',
    groupColor: '',
    headCellBg: headerCellsBgs[1],
    // customRender: (row: Row) => {
    //   percentsRender(row.tagsS);
    // },
  },
  {
    title: 'Запросы для отслеживания',
    id: 'searchKeys',
    width: 250,

    tooltipText: '',
    groupId: '',
    groupColor: '',
    headCellBg: headerCellsBgs[1],
    customRender: (row: Row) => {
      return <SearchStringCell row={row} />;
    },
  },
  {
    title: '',
    id: '',
    isDelim: true,
    width: 12,
  },
  /**/
  /**/
  {
    title: 'Закупка',
    id: 'sebesRub',
    width: 120,

    tooltipText: 'Себестоимость, стоимость закупки товара в руб на 1 шт',
    groupId: '',
    groupColor: '',
    headCellBg: headerCellsBgs[0],
    customRender: (row: Row) => valuteRender(row.sebesRub),
  },
  {
    title: 'Маркировка',
    id: 'markirovkaRub',
    width: 120,

    tooltipText: 'Затраты на фуллфилмент или самостоятельную маркировку товара',
    groupId: '',
    groupColor: '',
    headCellBg: headerCellsBgs[0],
    customRender: (row: Row) => valuteRender(row.markirovkaRub),
  },
  /**/
  /**/
  {
    title: 'Баз. % МП',
    id: 'basePercMp',
    width: 100,

    tooltipText: 'Процент комиссии ВБ по предмету',
    groupId: '',
    groupColor: '',
    headCellBg: headerCellsBgs[1],
    cellBg: cellsBgs[0],
    customRender: (row: Row) => percentsRender(row.basePercMp),
  },
  {
    title: 'Корр. % МП',
    id: 'addPercMp',
    width: 100,

    tooltipText:
      'Скорректируйте базовый % МП на величину всех опций из Конструктора тарифов. Значения могут быть как со знаком +, так и -',
    groupId: '',
    groupColor: '',
    headCellBg: headerCellsBgs[1],
    customRender: (row: Row) => percentsRender(row.addPercMp),
  },
  {
    title: 'Итог. % МП',
    id: 'percMp',
    width: 100,

    tooltipText: 'Процент комиссии ВБ по предмету',
    groupId: '',
    groupColor: '',
    headCellBg: headerCellsBgs[1],
    cellBg: cellsBgs[0],
    customRender: (row: Row) => percentsRender(row.percMp),
  },
  {
    title: 'ДхШхВ упаковки, см',
    id: 'dimensions',
    width: 150,

    tooltipText: '',
    groupId: '',
    groupColor: '',
    headCellBg: headerCellsBgs[1],
    cellBg: cellsBgs[0],
  },
  {
    title: 'Литраж, л',
    id: 'volume',
    width: 100,

    tooltipText: 'Объем упаковки в литрах,\nДхШхВ',
    groupId: '',
    groupColor: '',
    headCellBg: headerCellsBgs[1],
    cellBg: cellsBgs[0],
    customRender: (row: Row) => decimalValueRender(row.volume),
  },
  {
    title: 'Логистика МП с % выкупа',
    id: 'logisticPlanWithBuyoutPerc',
    width: 180,

    tooltipText: 'Расчет логистики с учетом % выкупа на основе тарифов трёх основных складов:',
    groupId: '',
    groupColor: '',
    headCellBg: headerCellsBgs[1],
    cellBg: cellsBgs[0],
    // customRender: (row: Row) => percentsRender(row.tags),
  },
  {
    title: 'Логистика МП с % выкупа (финотчет)',
    id: 'deliveryMpWithBuyoutRub',
    width: 180,

    tooltipText:
      'Фактические затраты на логистику с учетом возвратов. Расчет производится на основе еженедельных Фин.отчетов ВБ за крайние 30Д в пересчете на 1 ед. товара',
    groupId: '',
    groupColor: '',
    headCellBg: headerCellsBgs[1],
    cellBg: cellsBgs[0],
    customRender: (row: Row) => valuteRender(row.deliveryMpWithBuyoutRub),
  },
  {
    title: 'Хранение в день (расчетное)',
    id: 'perDayStorageFeeCalc',
    width: 180,

    tooltipText:
      'Расчет стоимости хранения в день на основе тарифов трёх основных складов:\n- Тула;\n- Казань;\t\n- Коледино.',
    groupId: '',
    groupColor: '',
    headCellBg: headerCellsBgs[1],
    cellBg: cellsBgs[0],
    customRender: (row: Row) => valuteRender(row.perDayStorageFeeCalc),
  },
  {
    title: 'Хранение в день (финотчет)',
    id: 'perDayStorageFeeReport',
    width: 180,

    tooltipText:
      'Фактические затраты на хранение с учетом ежедневного остатка на складах по тарифам соответствующих складов. Расчет производится на основе АПИ ВБ за крайние 30Д в пересчете на 1 ед. товара, руб',
    groupId: '',
    groupColor: '',
    headCellBg: headerCellsBgs[1],
    cellBg: cellsBgs[0],
    customRender: (row: Row) => valuteRender(row.perDayStorageFeeReport),
  },
  {
    title: 'Оборач., дней',
    id: 'turnover',
    customRender: (row: Row) => decimalValueRender(row.turnover),
    width: 100,

    tooltipText:
      'Количество дней за который все товарные остатки по конкретному товару могут быть распроданы.\n\nСтоит ограничение в 180 дней, так как иначе неверно рассчитывается хранение и маржа соотвественно',
    groupId: '',
    groupColor: '',
    headCellBg: headerCellsBgs[1],
    isCalcColor: (row: Row) => {
      const value = Number(row.turnover);
      if (value < 7) {
        return calcColors_3.bad;
      }
      if (value >= 7 && value < 30) {
        return calcColors_3.good;
      }
      if (value >= 30 && value < 60) {
        return calcColors_3.warning;
      }
      if (value > 60) {
        return calcColors_3.bad;
      }
    },
  },
  {
    title: 'Хранение, итог',
    id: 'hranenieRub',
    width: 150,

    tooltipText: 'Стоимость хранения с учетом оборачиваемости, руб',
    groupId: '',
    groupColor: '',
    headCellBg: headerCellsBgs[1],
    cellBg: cellsBgs[0],
    customRender: (row: Row) => valuteRender(row.hranenieRub),
  },
  {
    title: 'Эквайринг, %',
    id: 'acquiringPerc',
    width: 100,

    tooltipText:
      'Средний процент эквайринга. Рассчитывается на основе еженедельных Фин.отчетов ВБ за крайние 30Д. \nЕсли продаж за этот период не было, то устанавливается стандартное значение 1,5%.',
    groupId: '',
    groupColor: '',
    headCellBg: headerCellsBgs[1],
    cellBg: cellsBgs[0],
    customRender: (row: Row) => percentsRender(row.acquiringPerc),
  },
  {
    title: 'Эквайринг, средний 30Д',
    id: 'acquiringRub',
    width: 150,

    tooltipText:
      'Стоимость эквайринга на 1 ед. товара в руб. \nРассчитывается на основе еженедельных Фин.отчетов ВБ за крайние 30Д. \nЕсли продаж за этот период не было, то рассчитывается в размере 1,5% от "Цены с СПП".',
    groupId: '',
    groupColor: '',
    headCellBg: headerCellsBgs[1],
    cellBg: cellsBgs[0],
    customRender: (row: Row) => valuteRender(row.acquiringRub),
  },
  {
    title: 'Приёмка, средний коэфф. 90Д',
    id: 'priemkaRub',
    width: 150,
    customRender: (row: Row) => decimalValueRender(row.priemkaRub, 1),
    tooltipText:
      'Фактическая стоимость приемки 1 ед. товара за крайние 90Д.\nРассчитывается как средневзвешенное значение стоимости приемки одного товара на основе данных API WB о платной приемке.',
    groupId: '',
    groupColor: '',
    headCellBg: headerCellsBgs[1],
    cellBg: cellsBgs[0],
  },
  {
    title: 'Базовая приёмка 1 л (?)',
    id: 'priemkaBaseL',
    width: 150,
    customRender: (row: Row) => decimalValueRender(row.priemkaBaseL),
    tooltipText:
      'Базовая стоимость приемки 1л товара, указывается вручную.\nНа текущий момент тариф равен 1,7 руб',
    groupId: '',
    groupColor: '',
    headCellBg: headerCellsBgs[1],
    cellBg: cellsBgs[0],
    // customRender: (row: Row) => valuteRender(row.acquiringRub),
  },
  {
    title: 'Приёмка 1 шт, средний 90Д',
    id: 'priemkaRub',
    width: 150,

    tooltipText:
      'Фактическая стоимость приемки 1 ед. товара за крайние 90Д.\nРассчитывается как средневзвешенное значение стоимости приемки одного товара на основе данных API WB о платной приемке.',
    groupId: '',
    groupColor: '',
    headCellBg: headerCellsBgs[1],
    cellBg: cellsBgs[0],
    customRender: (row: Row) => valuteRender(row.priemkaRub),
  },
  /**/
  {
    title: '',
    id: 'priemkaRub',
    isDelim: true,
    width: 12,
  },
  /**/
  {
    title: '% выкупа 30Д',
    id: 'buyoutPercent',
    width: 100,

    tooltipText:
      'Суммарный процент выкупа, рассчитанный накопительным итогом за предыдущие 30 дней, по каждому дню',
    groupId: '',
    groupColor: '',
    headCellBg: headerCellsBgs[0],
    isCalcColor: (row: Row) => {
      if (Number(row?.buyoutPercent) > Number(row?.buyoutPercentSpecial)) {
        return calcColors_3.good;
      }
      return calcColors_3.bad;
    },
    customRender: (row: Row) => percentsRender(row.buyoutPercent),
  },
  {
    title: '% выкупа ниша',
    id: 'buyoutPercentSpecial',
    width: 100,

    tooltipText: 'Процент выкупа ниша',
    groupId: '',
    groupColor: '',
    headCellBg: headerCellsBgs[0],
    cellBg: cellsBgs[0],
    customRender: (row: Row) => percentsRender(row.buyoutPercentSpecial),
  },
  {
    title: 'Налог, %',
    id: 'tax',
    width: 100,

    tooltipText:
      'УСН - % налога от цены с СПП\n\nДоходы минус Расходы - цена с СПП минус комиссия МП минус себестоимость и минус доп расходы, умноженная на % налога\n\nОСН - Цена с СПП * 20% налога - цена закупки / 120 * 20 (учитывается входящий НДС]',
    groupId: '',
    groupColor: '',
    headCellBg: headerCellsBgs[0],
    customRender: (row: Row) => decimalValueRender(((row?.tax || 0) as number) * 100, 0),
  },

  {
    title: 'НДС, %',
    id: 'vatPerc',
    width: 100,

    tooltipText: 'Размер ставки НДС, указывается вручную',
    groupId: '',
    groupColor: '',
    headCellBg: headerCellsBgs[0],
    customRender: (row: Row) => percentsRender(((row?.vatPerc || 0) as number) * 100, 0),
  },
  {
    title: 'Налог итого, %',
    id: 'taxTotalPerc',
    width: 100,
    headerCellWidth: 200,
    tooltipText: 'Стоимость налога на 1 ед. товара, руб',
    groupId: '',
    groupColor: '',
    headCellBg: headerCellsBgs[0],
    cellBg: cellsBgs[0],
    customRender: (row: Row) => percentsRender(row.taxTotalPerc),
  },
  {
    title: 'Налог, руб',
    id: 'taxTotalRub',
    width: 100,
    headerCellWidth: 0,
    tooltipText: 'Налог, руб',
    groupId: '',
    groupColor: '',
    headCellBg: headerCellsBgs[0],
    cellBg: cellsBgs[0],
    customRender: (row: Row) => valuteRender(row.taxTotalRub),
  },
  {
    title: 'Доп. расходы',
    id: 'additionalCosts',
    width: 120,

    tooltipText: 'Любые дополнительные расходы, не учтенные ранее на 1 ед. товара',
    groupId: '',
    groupColor: '',
    headCellBg: headerCellsBgs[0],
    customRender: (row: Row) => valuteRender(row.additionalCosts),
  },
  {
    title: '[2 блок] Цена до СПП',
    id: 'discountedPrice',
    width: 120,

    tooltipText: 'Цена, по которой с нами, как с селлерами, рассчитывается ВБ',
    groupId: '',
    groupColor: '',
    headCellBg: headerCellsBgs[0],
    cellBg: cellsBgs[0],
    customRender: (row: Row) => valuteRender(row.discountedPrice),
  },
  {
    title: 'СПП',
    id: 'spp',
    width: 100,

    tooltipText:
      'Скидка постоянного покупателя\n\nНа неё влияют десятки показателей:\n• размеры упаковки\n• категория\n• склад хранения\n• оборачиваемость\n• участие в акциях и т.п.\n\nВ день СПП может появляться и пропадать у одного и того же товара, может меняться. Повлиять на это мы не можем.\n\nСПП выставляет сам ВБ с помощью искусственного интеллекта.\n\nМы считаем фактическую среднюю СПП за день по всем заказам за день.\n\nИменно поэтому данные у вас в кабинете по СПП и рассчитанные средние тут могут отличаться.',
    groupId: '',
    groupColor: '',
    headCellBg: headerCellsBgs[0],
    cellBg: cellsBgs[0],
    customRender: (row: Row) => percentsRender(row.spp),
  },
  {
    title: '[2 блок] Цена с СПП',
    id: 'discountedPriceWithSpp',
    width: 120,

    tooltipText: 'Фактическая цена продажи, по которой клиент купил товар, с учетом СПП от ВБ',
    groupId: '',
    groupColor: '',
    headCellBg: headerCellsBgs[0],
    cellBg: cellsBgs[0],
    customRender: (row: Row) => valuteRender(row.discountedPriceWithSpp),
  },
  /**/
  {
    title: '',
    id: 'discountedPriceWithSpp',
    isDelim: true,
    width: 12,
  },
  /**/
  /* Итоговые финансы до ДРР */
  {
    title: '[Итоговые финансы до ДРР] Расходы',
    id: 'expenses',
    width: 150,

    tooltipText: 'Итоговые финансы до ДРР',
    groupId: 'Итоговые финансы до ДРР',
    headCellBg: headerCellsBgs[1],
    cellBg: cellsBgs[2],
    customRender: (row: Row) => valuteRender(row.expenses),
  },
  {
    title: '[Итоговые финансы до ДРР] Прибыль',
    id: 'profitWithAdv',
    width: 150,

    tooltipText: 'Расчетная прибыль с учётом расходов на рекламу за день',
    groupId: 'Итоговые финансы до ДРР',
    headCellBg: headerCellsBgs[1],
    cellBg: cellsBgs[2],
    customRender: (row: Row) => valuteRender(row.profitWithAdv),
  },
  {
    title: '[Итоговые финансы до ДРР] Маржа',
    id: 'margWithoutAdv',
    width: 100,

    tooltipText:
      'Расчетная маржинальность с учетом всех расходов на ВБ по UNIT экономике, по средней цене до СПП за день',
    groupId: 'Итоговые финансы до ДРР',
    headCellBg: headerCellsBgs[1],
    cellBg: cellsBgs[2],
    customRender: (row: Row) => percentsRender(row.margWithoutAdv),
  },
  {
    title: '[Итоговые финансы до ДРР] ROI',
    id: 'margWithoutDrrRoi',
    width: 100,

    tooltipText:
      'ROI («Return On Investment», возврат инвестиций) — коэффициент рентабельности инвестиций, который помогает рассчитать окупаемость вложений в проект. \n',
    groupColor: '',
    groupId: 'Итоговые финансы до ДРР',
    headCellBg: headerCellsBgs[1],
    cellBg: cellsBgs[2],
    // customRender: (row: Row) => percentsRender(row.tags),
  },
  {
    title: '[Итоговые финансы до ДРР] На Р/С',
    // id: 'naRsDoDrr',
    id: 'forPayWithoutAdv',
    width: 150,

    tooltipText: 'Расчет ожидаемой суммы поступления на расчетный счет с продажи 1 ед. товара',
    groupId: 'Итоговые финансы до ДРР',
    headCellBg: headerCellsBgs[1],
    cellBg: cellsBgs[2],
    customRender: (row: Row) => valuteRender(row.naRsDoDrr),
  },
  /**/
  {
    title: '',
    id: 'expenses' + 'profitWithAdv' + 'margWithoutAdv' + 'naRsDoDrr',
    isDelim: true,
    width: 12,
  },
  /**/
  ...rk,
  ...finances_rk,
  /**/
  {
    title: '',
    id: finances_rk.map((el) => el.id).join(','),
    isDelim: true,
    width: 12,
  },
  /* Конверсии карточки 14Д */
  {
    title: 'CTR',
    id: 'ctrSearch',
    width: 120,

    tooltipText: 'Показатель кликабельности выбранной карточки товара в ПРК за день',
    groupId: 'Конверсии карточки 14Д',
    groupColor: '#EDE9FE',
    headCellBg: headerCellsBgs[4],
    cellBg: cellsBgs[0],
    customRender: (row: Row) => percentsRender(row.ctrSearch),
  }, // bg-purple-100 ≈ #EDE9FE
  {
    title: 'Конверсия в корз, %',
    id: 'clickToCart',
    width: 100,

    tooltipText: 'Клик в корзину',
    groupId: 'Конверсии карточки 14Д',
    groupColor: '#EDE9FE',
    headCellBg: headerCellsBgs[4],
    bgFormatingField: 'clickToCartGradientPercent',
    customRender: (row: Row) => percentsRender(row.ctrClickToCart),
  },
  {
    title: 'Конверсия в заказ, %',
    id: 'cartToOrder',
    width: 100,
    tooltipText: 'Корзина в заказ',
    groupId: 'Конверсии карточки 14Д',
    groupColor: '#EDE9FE',
    headCellBg: headerCellsBgs[4],
    bgFormatingField: 'cartToOrderGradientPercent',
    customRender: (row: Row) => percentsRender(row.cartToOrder),
  },
  {
    title: 'CR карточки',
    id: 'clickToOrder',
    width: 100,

    tooltipText: 'Конверсия из клика в заказ за крайние 14Д',
    groupId: 'Конверсии карточки 14Д',
    groupColor: '',
    bgFormatingField: 'clickToOrderGradientPercent',
    headCellBg: headerCellsBgs[4],
    // customRender: (row: Row) => percentsRender(row.cartToOrder),
  },
  {
    title: 'Кликов на 1 корзину',
    id: 'clicksPerCart',
    width: 120,

    tooltipText: 'Кликов на 1 корзину',
    groupId: 'Конверсии карточки 14Д',
    groupColor: '#EDE9FE',
    headCellBg: headerCellsBgs[4],
    cellBg: cellsBgs[1],
  },
  {
    title: 'Кликов на 1 заказ',
    id: 'clicksPerOrder',
    width: 120,

    tooltipText: 'Кликов на 1 заказ',
    groupId: 'Конверсии карточки 14Д',
    groupColor: '#EDE9FE',
    headCellBg: headerCellsBgs[4],
    cellBg: cellsBgs[1],
  },
  {
    title: 'Кликов на 1 выкуп',
    id: 'clicksPerBuyout',
    width: 120,

    tooltipText: 'Кликов на 1 выкуп',
    groupId: 'Конверсии карточки 14Д',
    headCellBg: headerCellsBgs[4],
    groupColor: '#EDE9FE',
    cellBg: cellsBgs[1],
  },
  {
    title: 'Показов на 1 выкуп',
    id: 'showsPerBuyout',
    width: 120,

    tooltipText: 'Показов на 1 выкуп',
    groupId: 'Конверсии карточки 14Д',
    headCellBg: headerCellsBgs[4],
    groupColor: '#EDE9FE',
    cellBg: cellsBgs[1],
  },
  {
    title: '% рекламы',
    id: 'promoPerc',
    width: 120,

    tooltipText: '% рекламы',
    groupId: 'Конверсии карточки 14Д',
    groupColor: '',
    headCellBg: headerCellsBgs[4],
    cellBg: cellsBgs[1],
    customRender: (row: Row) => percentsRender(row.promoPerc),
  },
  /**/
  {
    title: '',
    id: 'promoPerc',
    isDelim: true,
    width: 12,
  },
  /**/
  /*Расчёт максимум #F4ECFF */
  {
    title: 'Макс CPM',
    id: 'margWithDrrMaxCpm',
    width: 120,

    tooltipText:
      'Расчётная максимальная цена за 1000 показов, при которой товар будет работать в 0.',
    groupId: 'Расчёт максимум',
    groupColor: '',
    headCellBg: headerCellsBgs[4],
    cellBg: cellsBgs[0],
    // customRender: (row: Row) => valuteRender(row.promoPerc),
  },
  {
    title: '[Расчёт максимум] Макс цена клика',
    id: 'maxCpc',
    width: 120,

    tooltipText: 'Макс. CPC',
    groupId: 'Расчёт максимум',
    groupColor: '#EDE9FE',
    headCellBg: headerCellsBgs[4],
    cellBg: cellsBgs[0],
    customRender: (row: Row) => valuteRender(row.maxCpc),
  },
  {
    title: 'Макс. цена корзины',
    id: 'maxCartPrice',
    width: 120,

    tooltipText: 'Макс. цена корзины',
    groupId: 'Расчёт максимум',
    groupColor: '#EDE9FE',
    headCellBg: headerCellsBgs[4],
    cellBg: cellsBgs[0],
    customRender: (row: Row) => valuteRender(row.maxCartPrice),
  },
  {
    title: 'Макс. цена заказа',
    id: 'maxOrderPrice',
    width: 120,

    tooltipText: 'Макс. цена заказа',
    groupId: 'Расчёт максимум',
    groupColor: '#EDE9FE',
    headCellBg: headerCellsBgs[4],
    cellBg: cellsBgs[0],
    customRender: (row: Row) => valuteRender(row.maxOrderPrice),
  },
  {
    title: 'Макс. ДРР',
    id: 'maxDrr',
    width: 120,

    tooltipText: 'Макс. ДРР',
    groupId: 'Расчёт максимум',
    groupColor: '#EDE9FE',
    headCellBg: headerCellsBgs[4],
    cellBg: cellsBgs[0],
    customRender: (row: Row) => percentsRender(row.maxDrr),
  },
  /**/
  {
    title: '',
    id: 'maxDrr',
    isDelim: true,
    width: 12,
  },
  /* Расчёт по Марже до ДРР */
  {
    title: 'Желаемая маржа до ДРР',
    id: 'targetMarg',
    width: 120,

    tooltipText: 'Расчёт по Марже',
    groupId: 'Расчёт по Марже до ДРР',
    headCellBg: headerCellsBgs[3],
    customRender: (row: Row) => percentsRender(row.targetMarg),
  },
  {
    title: '[Расчет по марже до ДРР] Цена до СПП',
    id: 'margWithoutDrrPriceWithoutSpp',
    width: 120,

    tooltipText:
      'Цена, по которой с нами, как с селлерами, рассчитывается ВБ. Рассчитывается на основе желаемой маржи.',
    groupId: 'Расчёт по Марже до ДРР',
    headCellBg: headerCellsBgs[3],
    cellBg: cellsBgs[2],
    customRender: (row: Row) => valuteRender(row.priceBeforeSpp),
  },
  {
    title: '[Расчёт по Марже до ДРР] Цена с СПП',
    id: 'priceWithSpp',
    width: 120,

    tooltipText:
      'Фактическая цена продажи, по которой клиент купит товар, с учетом СПП от ВБ. Рассчитывается на основе желаемой маржи.',
    groupId: 'Расчёт по Марже до ДРР',
    headCellBg: headerCellsBgs[3],
    cellBg: cellsBgs[2],
    customRender: (row: Row) => valuteRender(row.priceWithSpp),
  },
  {
    title: '[Расчет по марже до ДРР] Прибыль',
    id: 'profit',
    width: 120,

    tooltipText: 'Расчетная прибыль на 1 ед. товара на основе желаемой маржи.',
    groupId: 'Расчёт по Марже до ДРР',
    headCellBg: headerCellsBgs[3],
    cellBg: cellsBgs[2],
    customRender: (row: Row) => valuteRender(row.profit),
  },
  {
    title: '[Расчёт по Марже до ДРР] ROI',
    id: 'margWithoutDrrRoi',
    width: 80,

    tooltipText:
      'ROI («Return On Investment», возврат инвестиций) — коэффициент рентабельности инвестиций(закупки товара), который помогает рассчитать окупаемость вложений в проект. Позволяет определить эффективность вложений в товар.',
    groupId: 'Расчёт по Марже до ДРР',
    headCellBg: headerCellsBgs[3],
    cellBg: cellsBgs[2],
    customRender: (row: Row) => percentsRender(row.profit),
  },
  /**/
  {
    title: '',
    id: 'unitRoi',
    isDelim: true,
    width: 12,
  },
  /*Расчет по Марже с ДРР*/
  {
    title: 'Желаемая Маржа с ДРР',
    id: 'margWithDrrTargetMarg',
    width: 120,

    tooltipText: 'Укажите желаемую маржинальность для расчета (заполняется вручную)',
    groupId: 'Расчет по Марже с ДРР',
    headCellBg: headerCellsBgs[5],
    customRender: (row: Row) => percentsRender(row.targetMargWithDrr),
  },
  {
    title: 'Нужный ДРР',
    id: 'margWithDrrCurrentDrr',
    width: 120,

    tooltipText: 'Расчетный ДРР, при котором вы получите желаемую маржу товара',
    groupId: 'Расчет по Марже с ДРР',
    headCellBg: headerCellsBgs[5],
    cellBg: cellsBgs[1],
    customRender: (row: Row) => percentsRender(row.currentDrr),
  },
  {
    title: '[Расчет по Марже с ДРР] Макс CPM',
    id: 'maxCpm',
    width: 120,

    tooltipText: 'Расчетный максимальный CPM для рекламы. Старайтесь ориентироваться больше на ДРР',
    groupId: 'Расчет по Марже с ДРР',
    headCellBg: headerCellsBgs[5],
    cellBg: cellsBgs[1],
    customRender: (row: Row) => valuteRender(row.maxCpm),
  },
  {
    title: '[Расчет по Марже с ДРР] Макс цена клика',
    id: 'margWithDrrMaxCpc',
    width: 120,

    tooltipText: 'Расчетная максимальная цена клика, при которой вы получите желаемую маржу',
    groupId: 'Расчет по Марже с ДРР',
    headCellBg: headerCellsBgs[5],
    cellBg: cellsBgs[1],
    customRender: (row: Row) => valuteRender(row.maxClickPrice),
  },
  /**/
  {
    title: '',
    id: 'maxClickPrice',
    isDelim: true,
    width: 12,
  },
  /*Расчёт по ДРР*/
  // #F4ECFF
  {
    title: 'Желаемый ДРР',
    id: 'drrTarget',
    width: 120,

    tooltipText: 'Расчёт по ДРР',
    groupId: 'Расчёт по ДРР',
    headCellBg: headerCellsBgs[4],
    customRender: (row: Row) => percentsRender(row.targetDrr),
  },
  {
    title: '[Расчёт по ДРР] Маржа',
    id: 'drrMarg',
    width: 120,

    tooltipText: 'Рассчитанная маржа по ДРР',
    groupId: 'Расчёт по ДРР',
    headCellBg: headerCellsBgs[4],
    cellBg: cellsBgs[1],
    customRender: (row: Row) => percentsRender(row.calcDrrMarg),
  },
  {
    title: '[Расчёт по ДРР] Макс CPM',
    id: 'drrMaxCpm',
    width: 120,

    tooltipText:
      'Расчётная максимальная цена за 1000 показов, при которой товар будет работать в 0.',
    groupId: 'Расчёт по ДРР',
    headCellBg: headerCellsBgs[4],
    cellBg: cellsBgs[1],
    // customRender: (row: Row) => valuteRender(row.targetMarg),
  },
  {
    title: '[Расчёт по ДРР] Макс цена клика',
    id: 'drrMaxCpc',
    width: 250,

    tooltipText: 'Расчётная максимальная цена клика, при которой товар будет работать в 0.',
    groupId: 'Расчёт по ДРР',
    headCellBg: headerCellsBgs[4],
    cellBg: cellsBgs[1],
    // customRender: (row: Row) => valuteRender(row.tags),
  },
  /**/
];

function percentsRender(value?: string | null | number, toFixed?: number) {
  if (!value && value !== 0 && value !== '') {
    return '';
  }
  return `${(Number(value) * 100).toFixed(toFixed === 0 ? 0 : toFixed || 0)}%`.replace('.', ',');
}
function valuteRender(value?: string | null | number) {
  if (!value && value !== 0 && value !== '') {
    return '';
  }
  return `${Number(value).toFixed(0)} ₽`;
}
function decimalValueRender(value?: string | null | number, toFixed: number = 2) {
  if (!value && value !== 0 && value !== '') {
    return '';
  }
  return `${Number(value).toFixed(toFixed).replace('.', ',')}`;
}
