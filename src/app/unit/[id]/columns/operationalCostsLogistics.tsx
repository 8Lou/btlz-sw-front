import { formatCurrencyRub, formatDecimalValueRender, formatPercent } from '@/utils/format';
import CurrencyRubCellWithExpenseAccountingToggler from './CurrencyRubCellWithExpenseAccountingToggler';
import { defaultThStyles } from './consts';
import { WIDTHS, columnHelper, getCalcBg } from './utils';

export const operationalCostsLogistics = [
  columnHelper.accessor('sebesRub', {
    header: 'Закупка',
    size: WIDTHS.LG,

    meta: {
      tooltipText: 'Себестоимость, стоимость закупки товара в руб на 1 шт',
      thStyles: defaultThStyles,
    },
    cell: ({ row }) => (
      <CurrencyRubCellWithExpenseAccountingToggler
        nmId={row.original.nmId}
        value={row.original.sebesRub ?? 0}
      />
    ),
  }),
  columnHelper.accessor('markirovkaRub', {
    header: 'Маркировка',
    size: WIDTHS.LG,

    meta: {
      tooltipText: 'Затраты на фуллфилмент или самостоятельную маркировку товара',
      thStyles: defaultThStyles,
    },
    cell: ({ row }) => (
      <CurrencyRubCellWithExpenseAccountingToggler
        nmId={row.original.nmId}
        value={row.original.markirovkaRub ?? 0}
      />
    ),
  }),
  columnHelper.accessor('basePercMp', {
    header: 'Баз. % МП',
    size: WIDTHS.SM,

    meta: {
      tooltipText: 'Процент комиссии ВБ по предмету',
      thStyles: defaultThStyles,
    },
    cell: ({ row }) => formatPercent(row.original.basePercMp),
  }),
  columnHelper.accessor('addPercMp', {
    header: 'Корр. % МП',
    size: WIDTHS.SM,

    meta: {
      tooltipText:
        'Скорректируйте базовый % МП на величину всех опций из Конструктора тарифов. Значения могут быть как со знаком +, так и -',
      thStyles: defaultThStyles,
    },
    cell: ({ row }) => formatPercent(row.original.addPercMp),
  }),
  columnHelper.accessor('percMp', {
    header: 'Итог. % МП',
    size: WIDTHS.SM,

    meta: {
      tooltipText:
        'Итоговый % МП - это сумма Базового % МП и Коррекции % МП, что отражает итоговую комиссию МП с учетом доп. опций в Конструкторе тарифов',
      thStyles: defaultThStyles,
    },
    cell: ({ row }) => formatPercent(row.original.percMp),
  }),
  columnHelper.accessor('dimensions', {
    header: 'ДхШхВ упаковки, см',
    size: WIDTHS.LG,

    meta: {
      tooltipText: '',
      thStyles: defaultThStyles,
    },
  }),
  columnHelper.accessor('volume', {
    header: 'Литраж, л',
    size: WIDTHS.SM,

    meta: {
      tooltipText: 'Объем упаковки в литрах,\nДхШхВ',
      thStyles: defaultThStyles,
    },
    cell: ({ row }) => formatDecimalValueRender(row.original.volume),
  }),
  columnHelper.accessor('logisticPlanWithBuyoutPerc', {
    header: 'Логистика МП с % выкупа',
    size: WIDTHS.LG,

    meta: {
      tooltipText:
        'Расчет логистики с учетом % выкупа на основе тарифов трёх основных складов:\n- Тула;\n- Казань;\n- Коледино.',
      thStyles: defaultThStyles,
    },
    cell: ({ row }) => formatCurrencyRub(row.original.logisticPlanWithBuyoutPerc),
  }),
  columnHelper.accessor('deliveryMpWithBuyoutRub', {
    header: 'Логистика МП с % выкупа (финотчет)',
    size: WIDTHS.LG,

    meta: {
      tooltipText:
        'Фактические затраты на логистику с учетом возвратов. Расчет производится на основе еженедельных Фин.отчетов ВБ за крайние 30Д в пересчете на 1 ед. товара',
      thStyles: defaultThStyles,
    },
    cell: ({ row }) => formatCurrencyRub(row.original.deliveryMpWithBuyoutRub),
  }),
  columnHelper.accessor('perDayStorageFeeCalc', {
    header: 'Хранение в день (расчетное)',
    size: WIDTHS.LG,

    meta: {
      tooltipText:
        'Расчет стоимости хранения в день на основе тарифов трёх основных складов:\n- Тула;\n- Казань;\n- Коледино.',
      thStyles: defaultThStyles,
    },
    cell: ({ row }) => formatCurrencyRub(row.original.perDayStorageFeeCalc),
  }),
  columnHelper.accessor('perDayStorageFeeReport', {
    header: 'Хранение в день (финотчет)',
    size: WIDTHS.LG,

    meta: {
      tooltipText:
        'Фактические затраты на хранение с учетом ежедневного остатка на складах по тарифам соответствующих складов. Расчет производится на основе АПИ ВБ за крайние 30Д в пересчете на 1 ед. товара, руб',
      thStyles: defaultThStyles,
    },
    cell: ({ row }) => formatCurrencyRub(row.original.perDayStorageFeeReport),
  }),
  columnHelper.accessor('turnover', {
    header: 'Оборач., дней',
    size: WIDTHS.MD,
    cell: ({ row }) => formatDecimalValueRender(row.original.turnover),

    meta: {
      tooltipText:
        'Количество дней за который все товарные остатки по конкретному товару могут быть распроданы.\n\nСтоит ограничение в 180 дней, так как иначе неверно рассчитывается хранение и маржа соотвественно',
      thStyles: defaultThStyles,
      tdStyles: (row) => {
        const value = Number(row.turnover);
        if (value < 7) {
          return getCalcBg('bad');
        }
        if (value >= 7 && value < 30) {
          return getCalcBg('good');
        }
        if (value >= 30 && value < 60) {
          return getCalcBg('warning');
        }
        return getCalcBg('bad');
      },
    },
  }),
  columnHelper.accessor('hranenieRub', {
    header: 'Хранение, итог',
    size: WIDTHS.LG,

    meta: {
      tooltipText: 'Стоимость хранения с учетом оборачиваемости, руб',
      thStyles: defaultThStyles,
    },
    cell: ({ row }) => formatCurrencyRub(row.original.hranenieRub),
  }),
  columnHelper.accessor('acquiringPerc', {
    header: 'Эквайринг, %',
    size: WIDTHS.SM,

    meta: {
      tooltipText:
        'Средний процент эквайринга. Рассчитывается на основе еженедельных Фин.отчетов ВБ за крайние 30Д. \nЕсли продаж за этот период не было, то устанавливается стандартное значение 1,5%.',
      thStyles: defaultThStyles,
    },
    cell: ({ row }) => formatPercent(row.original.acquiringPerc),
  }),
  columnHelper.accessor('acquiringRub', {
    header: 'Эквайринг, средний 30Д',
    size: WIDTHS.LG,

    meta: {
      tooltipText:
        'Стоимость эквайринга на 1 ед. товара в руб. \nРассчитывается на основе еженедельных Фин.отчетов ВБ за крайние 30Д. \nЕсли продаж за этот период не было, то рассчитывается в размере 1,5% от "Цены с СПП".',
      thStyles: defaultThStyles,
    },
    cell: ({ row }) => formatCurrencyRub(row.original.acquiringRub),
  }),
  columnHelper.accessor('priemkaCoefficient', {
    header: 'Приёмка, средний коэфф. 90Д',
    size: WIDTHS.LG,
    cell: ({ row }) => formatDecimalValueRender(row.original.priemkaCoefficient, 1),
    meta: {
      tooltipText:
        'Средний коэффициент приемки за крайние 90Д.\nРассчитывается как отношение фактической стоимости приемки к базовой стоимости приемки товара.',
      thStyles: defaultThStyles,
    },
  }),
  columnHelper.accessor('priemkaBaseL', {
    header: 'Базовая приёмка 1 л',
    size: WIDTHS.LG,
    cell: ({ row }) => formatDecimalValueRender(row.original.priemkaBaseL),
    meta: {
      tooltipText:
        'Базовая стоимость приемки 1л товара, указывается вручную.\nНа текущий момент тариф равен 1,7 руб',
      thStyles: defaultThStyles,
    },
  }),
  columnHelper.accessor('priemkaRub', {
    header: 'Приёмка 1 шт, средний 90Д',
    size: WIDTHS.LG,

    meta: {
      tooltipText:
        'Фактическая стоимость приемки 1 ед. товара за крайние 90Д.\nРассчитывается как средневзвешенное значение стоимости приемки одного товара на основе данных API WB о платной приемке.',
      thStyles: defaultThStyles,
    },
    cell: ({ row }) => formatCurrencyRub(row.original.priemkaRub),
  }),
];

export default operationalCostsLogistics;
