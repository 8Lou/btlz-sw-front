import { columnHelper } from '@/app/checklist/[id]/columns/utils';
import { ChecklistRow } from '@/app/checklist/[id]/model/ChecklistRow';
import { type ColumnDef } from '@tanstack/react-table';
import { ChecklistTableBlock } from '../types';
import { COLOR_SCALES } from '@/shared/ui/table/cells/colorScale';
import {
  formatCurrencyRubNullable,
  formatNumberNullable,
  formatPercentWithOptions,
} from '@/utils/format';
import type { GradientValue } from '@/app/checklist/[id]/model/checklist.types';

const avgPriceColorScale = COLOR_SCALES.checklistAvgPrice([0, 1]);
const whiteToGreenColorScale = COLOR_SCALES.checklistWhiteToGreen([0, 1]);
const sppGreenColorScale = COLOR_SCALES.checklistSppGreen([0, 1]);

const getGradientField = (row: ChecklistRow, fieldName: string): GradientValue | null => {
  const rawValue = row[fieldName as keyof ChecklistRow];
  if (typeof rawValue !== 'object' || rawValue === null) return null;
  const candidate = rawValue as Partial<GradientValue>;
  if (typeof candidate.value !== 'number' || !Number.isFinite(candidate.value)) return null;
  const gradientValue =
    typeof candidate.gradientValue === 'number' && Number.isFinite(candidate.gradientValue)
      ? candidate.gradientValue
      : null;

  return {
    value: candidate.value,
    gradientValue,
  } as GradientValue;
};

type CostPerPieceColumnConfig = {
  id: string;
  header: string;
  primaryField: string;
  secondaryPercentField?: string;
  valueType: 'rub' | 'percent' | 'number';
  size?: number;
  minSize?: number;
  maxSize?: number;
  headerBgClass?: string;
  leftDivider?: boolean;
  gradientScale?: 'red' | 'green' | 'none';
  conditionalFormatting?: 'krrr' | 'spp' | 'negativeValueAlert';
  tooltipText: string;
};

const costPerPieceColumnConfigs: CostPerPieceColumnConfig[] = [
  {
    id: 'sebes_rub',
    header: 'Себестоим\nость',
    primaryField: 'sebesRub',
    secondaryPercentField: 'sebesRubAvgPricePerc',
    valueType: 'rub',
    tooltipText: 'Слева сумма расхода на 1 шт\nСправа % расхода от цены до СПП',
  },
  {
    id: 'markirovka_rub',
    header: 'Маркировка',
    primaryField: 'markirovkaRub',
    secondaryPercentField: 'markirovkaRubAvgPricePerc',
    valueType: 'rub',
    tooltipText: 'Слева сумма расхода на 1 шт\n' + 'Справа % расхода от цены до СПП',
  },
  {
    id: 'perc_mp_rub',
    header: 'Коммисия \nWB',
    primaryField: 'percMpRub',
    secondaryPercentField: 'percMpRubAvgPricePerc',
    valueType: 'rub',
    tooltipText: 'Слева сумма расхода на 1 шт\n' + 'Справа % расхода от цены до СПП',
  },
  {
    id: 'delivery_mp_with_buyout_rub',
    header: 'Логистика\n фин. отчет',
    primaryField: 'deliveryMpWithBuyoutRub',
    secondaryPercentField: 'deliveryMpWithBuyoutRubAvgPricePerc',
    valueType: 'rub',
    tooltipText:
      'Фактические затраты на логистику с учетом возвратов.\n' +
      '\n' +
      'Расчет производится на основе еженедельных Фин.отчетов ВБ за крайние 30Д в пересчете на 1 ед. товара от крайней даты еженедельного фин отчета\n' +
      '\n' +
      'Слева сумма расхода на 1 шт\n' +
      'Справа % расхода от цены до СПП',
  },
  {
    id: 'hranenie_rub',
    header: 'Хранение',
    primaryField: 'hranenieRub',
    secondaryPercentField: 'hranenieRubAvgPricePerc',
    valueType: 'rub',
    tooltipText:
      'Фактические затраты на хранение с учетом ежедневного остатка на складах по тарифам соответствующих складов.\n' +
      '\n' +
      'Расчет производится на основе АПИ ВБ за крайние 30Д в пересчете на 1 ед. товара с учетом оборачиваемости.\n' +
      '\n' +
      'В данном случае Оборачиваемость - это кол-во дней, за которые все товарные остатки по конкретному товару могут быть распроданы.\n' +
      '\n' +
      'Стоит ограничение в 180 дней, так как иначе неверно рассчитывается хранение и маржа соотвественно.\n' +
      '\n' +
      'Слева сумма расхода на 1 шт\n' +
      'Справа % расхода от цены до СПП',
  },
  {
    id: 'acquiring_rub',
    header: 'Эквайринг',
    primaryField: 'acquiringRub',
    secondaryPercentField: 'acquiringRubAvgPricePerc',
    valueType: 'rub',
    tooltipText:
      'Средний процент эквайринга. Рассчитывается на основе еженедельных Фин.отчетов ВБ за крайние 30Д. \n' +
      'Если продаж за этот период не было, то устанавливается стандартное значение 1,5%.\n' +
      '\n' +
      'Слева сумма расхода на 1 шт\n' +
      'Справа % расхода от цены до СПП',
  },
  {
    id: 'priemka_rub',
    header: 'Приёмка',
    primaryField: 'priemkaRub',
    secondaryPercentField: 'priemkaRubAvgPricePerc',
    valueType: 'rub',
    tooltipText:
      'Фактическая стоимость приемки 1 ед. товара за крайние 90Д.\n' +
      'Рассчитывается как средневзвешенное значение стоимости приемки одного товара на основе данных API WB о платной приемке.\n' +
      '\n' +
      'Слева сумма расхода на 1 шт\n' +
      'Справа % расхода от цены до СПП',
  },
  {
    id: 'tax_total_rub',
    header: 'Налог',
    primaryField: 'taxTotalRub',
    secondaryPercentField: 'taxTotalRubAvgPricePerc',
    valueType: 'rub',
    tooltipText: 'Слева сумма расхода на 1 шт\n' + 'Справа % расхода от цены до СПП',
  },
  {
    id: 'additional_costs',
    header: 'Доп. расходы',
    primaryField: 'additionalCosts',
    secondaryPercentField: 'additionalCostsAvgPricePerc',
    valueType: 'rub',
    tooltipText: 'Слева сумма расхода на 1 шт\nСправа % расхода от цены до СПП',
  },
  {
    id: 'spp',
    header: 'СПП',
    size: 80,
    primaryField: 'spp',
    valueType: 'percent',
    headerBgClass: 'bg-green-200',
    leftDivider: true,
    gradientScale: 'green',
    conditionalFormatting: 'spp',
    tooltipText:
      'Скидка постоянного покупателя\n' +
      '\n' +
      'На неё влияют десятки показателей:\n' +
      '• размеры упаковки\n' +
      '• категория\n' +
      '• склад хранения\n' +
      '• оборачиваемость\n' +
      '• участие в акциях и т.п.\n' +
      '\n' +
      'В день СПП может появляться и пропадать у одного и того же товара, может меняться. Повлиять на это мы не можем.\n' +
      '\n' +
      'СПП выставляет сам ВБ с помощью искусственного интеллекта.\n' +
      '\n' +
      'Мы считаем фактическую среднюю СПП за день по всем заказам за день.\n' +
      '\n' +
      'Именно поэтому данные у вас в кабинете по СПП и рассчитанные средние тут могут отличаться.',
  },
  {
    id: 'avg_price_with_spp',
    header: 'Цена с СПП',
    primaryField: 'avgPriceWithSpp',
    valueType: 'rub',
    headerBgClass: 'bg-green-200',
    gradientScale: 'none',
    tooltipText: 'Фактическая цена продажи, по которой клиент купил товар, с учетом СПП от ВБ',
  },
  {
    id: 'marg_without_adv',
    header: 'Маржа до\nДРР',
    size: 80,
    primaryField: 'margWithoutAdv',
    valueType: 'percent',
    headerBgClass: 'bg-green-200',
    leftDivider: true,
    gradientScale: 'green',
    conditionalFormatting: 'negativeValueAlert',
    tooltipText:
      'Расчетная маржинальность с учетом всех расходов на ВБ по UNIT экономике, по средней цене до СПП за день',
  },
  {
    id: 'marg_with_adv',
    header: 'Маржа с\n ДРР',
    size: 80,
    primaryField: 'margWithAdv',
    valueType: 'percent',
    headerBgClass: 'bg-green-200',
    gradientScale: 'green',
    conditionalFormatting: 'negativeValueAlert',
    tooltipText: 'Расчетная прибыль на основе заказов и среднего процента выкупа за день',
  },
  {
    id: 'profit_without_adv',
    header: 'Прибыль до\nДРР',
    primaryField: 'profitWithoutAdv',
    valueType: 'rub',
    headerBgClass: 'bg-green-200',
    gradientScale: 'green',
    conditionalFormatting: 'negativeValueAlert',
    tooltipText: 'Рентабельность без рекламных расходов',
  },
  {
    id: 'profit_with_adv',
    header: 'Прибыль с\nДРР',
    primaryField: 'profitWithAdv',
    valueType: 'rub',
    headerBgClass: 'bg-green-200',
    gradientScale: 'green',
    conditionalFormatting: 'negativeValueAlert',
    tooltipText: 'Расчетная прибыль с учётом расходов на рекламу за день',
  },
  {
    id: 'krrr',
    header: 'КРРР',
    size: 80,
    primaryField: 'krrr',
    valueType: 'percent',
    headerBgClass: 'bg-green-200',
    leftDivider: true,
    gradientScale: 'green',
    conditionalFormatting: 'krrr',
    tooltipText:
      'КРРР - Коэффициент рентабельности рекламных расходов. \n' +
      '\n' +
      'Показывает, какая доля прибыли остаётся после вычета рекламных расходов относительно прибыли до ДРР.\n' +
      '\n' +
      'Прибыль с ДРР / Прибыль до ДРР',
  },
];

const formatPrimaryValue = (
  value: number | null,
  valueType: CostPerPieceColumnConfig['valueType'],
): string => {
  if (value === null) return '—';
  if (valueType === 'rub') return formatCurrencyRubNullable(value) || '—';
  if (valueType === 'percent') {
    return (
      formatPercentWithOptions(value, {
        fractionDigits: 2,
        multiplier: 100,
        emptyValue: '—',
        roundingDigits: 2,
      }) || '—'
    );
  }
  return formatNumberNullable(value, 2) || '—';
};

const getKrrrCellBackground = (value: number | null): string | undefined => {
  if (value === null) return undefined;
  if (value === 0) return '#FFFFFF';
  if (value < 0.2) return '#EA9999';
  if (value < 0.3) return '#F4CCCC';
  if (value < 0.5) return '#FDE5CD';
  if (value < 0.7) return '#D9EAD3';
  if (value < 0.8) return '#94C47D';
  return '#57BB8A';
};

const getSppCellBackground = (
  value: number | null,
  defaultGradientColor: string | undefined,
): string | undefined => {
  if (value !== null && value < 0.12) return '#FFFFFF';
  return defaultGradientColor;
};

const getNegativeValueAlertBackground = (
  value: number | null,
  defaultGradientColor: string | undefined,
): string | undefined => {
  if (value !== null && value < 0) return '#F4CCCC';
  return defaultGradientColor;
};

const getGradientCellBackground = (
  normalizedRatio: number | null,
  config: CostPerPieceColumnConfig,
): string | undefined => {
  //TODO var(--color-background) белый цвет, нужен рефактор по неймингу всех цветов
  if (normalizedRatio === null || config.gradientScale === 'none') return 'var(--color-background)';

  if (config.gradientScale === 'green') {
    return config.conditionalFormatting === 'spp'
      ? sppGreenColorScale(normalizedRatio)
      : whiteToGreenColorScale(normalizedRatio);
  }

  return avgPriceColorScale(normalizedRatio);
};

const getCellBackgroundColor = (
  conditionalFormatting: CostPerPieceColumnConfig['conditionalFormatting'],
  value: number | null,
  gradientCellBackgroundColor: string | undefined,
): string | undefined => {
  switch (conditionalFormatting) {
    case 'krrr':
      return getKrrrCellBackground(value);
    case 'spp':
      return getSppCellBackground(value, gradientCellBackgroundColor);
    case 'negativeValueAlert':
      return getNegativeValueAlertBackground(value, gradientCellBackgroundColor);
    default:
      return gradientCellBackgroundColor;
  }
};

const createCostPerPieceColumn = (config: CostPerPieceColumnConfig) =>
  columnHelper.accessor((row: ChecklistRow) => row[config.primaryField as keyof ChecklistRow], {
    id: config.id,
    header: config.header,
    size: config.size ?? 100,
    minSize: config.minSize,
    maxSize: config.maxSize,
    meta: {
      thClassName: `[&::before]:hidden ${config.headerBgClass ?? 'bg-sky-125'} border-b! border-b-gray-600! h-full! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0! flex items-center justify-center ${config.leftDivider ? 'border-l! border-l-gray-500!' : ''}`,
      tdClassName: `p-0! ${config.leftDivider ? 'border-l! border-l-gray-600!' : ''}`,
      tooltipText: config.tooltipText,
    },
    cell: ({ row }) => {
      const costField = getGradientField(row.original, config.primaryField);
      const fallbackRaw = row.original[config.primaryField as keyof ChecklistRow];
      const fallbackValue = typeof fallbackRaw === 'number' ? fallbackRaw : null;
      const value = costField?.value ?? fallbackValue;
      const ratio = costField?.gradientValue ?? null;
      const avgPricePercRaw = config.secondaryPercentField
        ? row.original[config.secondaryPercentField as keyof ChecklistRow]
        : null;
      const avgPricePerc = typeof avgPricePercRaw === 'number' ? avgPricePercRaw : null;
      const normalizedRatio = ratio !== null ? Math.max(0, Math.min(1, ratio)) : null;
      const gradientCellBackgroundColor = getGradientCellBackground(normalizedRatio, config);
      const cellBackgroundColor = getCellBackgroundColor(
        config.conditionalFormatting,
        value,
        gradientCellBackgroundColor,
      );
      return (
        <div
          className="w-full h-full flex gap-1 justify-center items-center overflow-hidden"
          style={{ backgroundColor: cellBackgroundColor }}
        >
          <span>{formatPrimaryValue(value, config.valueType)}</span>
          {config.secondaryPercentField ? (
            <span className="text-2xs text-gray-700">
              {avgPricePerc === null
                ? '—'
                : formatPercentWithOptions(avgPricePerc, {
                    fractionDigits: 2,
                    multiplier: 100,
                    emptyValue: '—',
                    roundingDigits: 1,
                  })}
            </span>
          ) : null}
        </div>
      );
    },
  });

const costPerPieceColumns = costPerPieceColumnConfigs.map(createCostPerPieceColumn);

const costPerPieceColumnIds = costPerPieceColumnConfigs.map((column) => column.id);

export const costPerPieceBlock: ChecklistTableBlock<ChecklistRow> = {
  id: 'costPerPiece',
  section: {
    id: 'cost_per_piece_section',
    label: 'Расходы на 1 шт',
    barColor: 'var(--color-sky-125)',
    defaultExpanded: true,
    barHeaderHeight: 105,
    columnIds: costPerPieceColumnIds,
  },
  columns: costPerPieceColumns as ColumnDef<ChecklistRow>[],
};
