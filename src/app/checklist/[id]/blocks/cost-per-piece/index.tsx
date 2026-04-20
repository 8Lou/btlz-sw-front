import { columnHelper } from '@/app/checklist/[id]/columns/utils';
import { ChecklistRow } from '@/app/checklist/[id]/model/ChecklistRow';
import { type ColumnDef } from '@tanstack/react-table';
import { ChecklistTableBlock } from '../types';
import { createColorScale } from '@/shared/ui/table/cells/colorScale';
import { formatCurrencyRubNullable, formatPercentWithOptions } from '@/utils/format';
import type { GradientValue } from '@/app/checklist/[id]/model/checklist.types';

const avgPriceColorScale = createColorScale({
  colors: ['#FFFFFF', '#E67C73'],
  breakpoints: [0, 1],
});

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
  rubField: string;
  avgPricePercField: string;
  tooltipText: string;
};

const costPerPieceColumnConfigs: CostPerPieceColumnConfig[] = [
  {
    id: 'sebes_rub',
    header: 'Себестоим\nость',
    rubField: 'sebesRub',
    avgPricePercField: 'sebesRubAvgPricePerc',
    tooltipText: 'Слева сумма расхода на 1 шт\nСправа % расхода от цены до СПП',
  },
  {
    id: 'markirovka_rub',
    header: 'Маркировка',
    rubField: 'markirovkaRub',
    avgPricePercField: 'markirovkaRubAvgPricePerc',
    tooltipText: 'Слева сумма расхода на 1 шт\n' + 'Справа % расхода от цены до СПП',
  },
  {
    id: 'perc_mp_rub',
    header: 'Коммисия \nWB',
    rubField: 'percMpRub',
    avgPricePercField: 'percMpRubAvgPricePerc',
    tooltipText: 'Слева сумма расхода на 1 шт\n' + 'Справа % расхода от цены до СПП',
  },
  {
    id: 'delivery_mp_with_buyout_rub',
    header: 'Логистика\n фин. отчет',
    rubField: 'deliveryMpWithBuyoutRub',
    avgPricePercField: 'deliveryMpWithBuyoutRubAvgPricePerc',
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
    rubField: 'hranenieRub',
    avgPricePercField: 'hranenieRubAvgPricePerc',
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
    rubField: 'acquiringRub',
    avgPricePercField: 'acquiringRubAvgPricePerc',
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
    rubField: 'priemkaRub',
    avgPricePercField: 'priemkaRubAvgPricePerc',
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
    rubField: 'taxTotalRub',
    avgPricePercField: 'taxTotalRubAvgPricePerc',
    tooltipText: 'Слева сумма расхода на 1 шт\n' + 'Справа % расхода от цены до СПП',
  },
  {
    id: 'additional_costs',
    header: 'Доп. расходы',
    rubField: 'additionalCosts',
    avgPricePercField: 'additionalCostsAvgPricePerc',
    tooltipText: 'Слева сумма расхода на 1 шт\nСправа % расхода от цены до СПП',
  },
];

const createCostPerPieceColumn = (config: CostPerPieceColumnConfig) =>
  columnHelper.accessor((row: ChecklistRow) => row[config.rubField as keyof ChecklistRow], {
    id: config.id,
    header: config.header,
    size: 100,
    meta: {
      thClassName:
        '[&::before]:hidden bg-sky-125 border-b! border-b-gray-600! h-full! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0! flex items-center justify-center',
      tdClassName: 'p-0!',
      tooltipText: config.tooltipText,
    },
    cell: ({ row }) => {
      const costField = getGradientField(row.original, config.rubField);
      const value = costField?.value ?? null;
      const ratio = costField?.gradientValue ?? null;
      const avgPricePercRaw = row.original[config.avgPricePercField as keyof ChecklistRow];
      const avgPricePerc = typeof avgPricePercRaw === 'number' ? avgPricePercRaw : null;
      const cellBackgroundColor =
        ratio !== null ? avgPriceColorScale(Math.max(0, Math.min(1, ratio))) : undefined;

      return (
        <div
          className="w-full h-full flex gap-1 justify-center items-center overflow-hidden"
          style={{ backgroundColor: cellBackgroundColor }}
        >
          <span>{formatCurrencyRubNullable(value)}</span>
          <span className="text-[10px] text-gray-700">
            {formatPercentWithOptions(avgPricePerc, {
              fractionDigits: 2,
              multiplier: 100,
              emptyValue: '',
              roundingDigits: 1,
            })}
          </span>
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
