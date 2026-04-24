import type { ColumnDef, TableMeta } from '@tanstack/react-table';
import clsx from 'clsx';
import type { ReactNode } from 'react';
import type { ChecklistRow } from '@/app/checklist/[id]/model/ChecklistRow';
import type { ChecklistSummary, GradientValue } from '@/app/checklist/[id]/model/checklist.types';
import { COLOR_SCALES, createColorScale } from '@/shared/ui/table/cells/colorScale';
import type { ChecklistTableBlock } from '../types';
import { columnHelper } from '@/app/checklist/[id]/columns/utils';
import { formatPercent } from '@/utils/format';

const commonThClassName = clsx(
  '!bg-purple-100 !font-medium !font-sans',
  'border-b border-gray-300 leading-[120%] text-gray-900',
);
const ransomPercentageThClassName = clsx(commonThClassName, '!text-center', 'leading-[120%]');
const ransomPercentageTdClassName = clsx('flex items-center justify-center p-0! bg-white');
type BuyoutPercentValue = number | GradientValue | null | undefined;
const BUYOUT_PERCENT_GRADIENT_BREAKPOINTS = [0, 0.5, 1];
const BUYOUT_PERCENT_GRADIENT_COLORS = ['#E67B73', '#FED666', '#56BB8A'] as const;
const buyoutPercentGradientScale = createColorScale({
  colors: BUYOUT_PERCENT_GRADIENT_COLORS,
  breakpoints: BUYOUT_PERCENT_GRADIENT_BREAKPOINTS,
});

const isGradientValue = (value: BuyoutPercentValue): value is GradientValue =>
  typeof value === 'object' &&
  value !== null &&
  'value' in value &&
  typeof value.value === 'number';

const getNumericValue = (value: BuyoutPercentValue): number | null => {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (isGradientValue(value) && Number.isFinite(value.value)) return value.value;
  return null;
};

const getGradientRatio = (value: BuyoutPercentValue): number | null => {
  if (!isGradientValue(value)) return null;
  return Number.isFinite(value.gradientValue) ? value.gradientValue : null;
};

const getBuyoutPercentColorByGradient = (
  ratio: number | null,
  min: number | null,
  max: number | null,
): string | null => {
  //TODO var(--color-background) белый цвет, нужен рефактор по неймингу всех цветов
  if (ratio === null || min === null || max === null) return 'var(--color-background)';
  if (max <= min || ratio <= min) return 'var(--color-background)';
  const normalizedRatio = (ratio - min) / (max - min);
  return buyoutPercentGradientScale(Math.max(0, Math.min(1, normalizedRatio)));
};

const getBuyoutPercentColor = (
  value: number | null,
  min: number | null,
  max: number | null,
): string | null => {
  if (value === null || min === null || max === null) return null;
  if (max <= min) return null;
  return COLOR_SCALES.checklist([min, max])(value);
};

const getBuyoutPercentMinMax = (
  rows: ChecklistRow[],
  fieldName: 'buyoutPercentMonth' | 'buyoutPercentDay',
): { min: number | null; max: number | null } => {
  const values = rows.reduce<number[]>((acc, row) => {
    const value = getNumericValue(row[fieldName]);
    if (value !== null) {
      acc.push(value);
    }
    return acc;
  }, []);

  return {
    min: values.length ? Math.min(...values) : null,
    max: values.length ? Math.max(...values) : null,
  };
};

const getBuyoutPercentGradientMinMax = (
  rows: ChecklistRow[],
  fieldName: 'buyoutPercentMonth' | 'buyoutPercentDay',
): { min: number | null; max: number | null } => {
  const ratios = rows.reduce<number[]>((acc, row) => {
    const ratio = getGradientRatio(row[fieldName]);
    if (ratio !== null) {
      acc.push(ratio);
    }
    return acc;
  }, []);

  return {
    min: ratios.length ? Math.min(...ratios) : null,
    max: ratios.length ? Math.max(...ratios) : null,
  };
};

const getChecklistSummary = (tableMeta: unknown): ChecklistSummary | undefined =>
  (tableMeta as (TableMeta<ChecklistRow> & { checklistSummary?: ChecklistSummary }) | undefined)
    ?.checklistSummary;

const createBuyoutHeader = (title: ReactNode, subValue: string) => (
  <div className="flex h-full min-h-0 min-w-0 w-full flex-col p-0!">
    <div className={clsx(ransomPercentageThClassName, '!border-b !border-b-gray-300 h-15.75 py-4')}>
      {title}
    </div>
    <div className="h-6.25 py-2">{subValue}</div>
  </div>
);

const ransomPercentageColumns = [
  columnHelper.accessor('buyoutPercentMonth', {
    id: 'buyout_percent_month',
    header: ({ table }) => {
      const summary = getChecklistSummary(table.options.meta);

      return createBuyoutHeader('За \n месяц', formatPercent(summary?.buyoutPercentMonth ?? 0));
    },
    size: 80,
    meta: {
      tooltipText:
        'Процент выкупа по всем завершенным заказам за крайние 30 дней накопленным итогом, с учетом возвратов.\n' +
        '\n' +
        'Например, если за предыдущие 30Д было 1000 заказов, то мы смотрим сколько выкупов и возвратов было именно по этим заказам. Товары в пути (незавершенные) не учитываются.',
      showSortIcon: false,
      thClassName: clsx(ransomPercentageThClassName, 'border-b-1! border-b-gray-600!'),
      tdClassName: ransomPercentageTdClassName,
      headerLabel: 'За месяц',
      getExportValue: (cell) => {
        const raw = cell.getValue();
        const value = getNumericValue(raw);
        return value !== null ? (formatPercent(value) ?? '') : '';
      },
    },
    cell: ({ getValue, table }) => {
      const value = getValue();
      const numberValue = getNumericValue(value);
      const gradientRatio = getGradientRatio(value);
      const { min, max } = getBuyoutPercentMinMax(table.options.data, 'buyoutPercentMonth');
      const { min: gradientMin, max: gradientMax } = getBuyoutPercentGradientMinMax(
        table.options.data,
        'buyoutPercentMonth',
      );
      const cellBackgroundColor =
        getBuyoutPercentColorByGradient(gradientRatio, gradientMin, gradientMax) ??
        getBuyoutPercentColor(numberValue, min, max);

      return (
        <div
          className="flex justify-center text-center items-center h-full w-full"
          style={{ backgroundColor: cellBackgroundColor ?? undefined }}
        >
          {formatPercent(numberValue)}
        </div>
      );
    },
  }),
  columnHelper.accessor('buyoutPercentDay', {
    id: 'buyout_percent_day',
    header: ({ table }) => {
      const summary = getChecklistSummary(table.options.meta);

      return createBuyoutHeader('На дату заказа', formatPercent(summary?.buyoutPercentDay ?? 0));
    },
    size: 80,
    meta: {
      tooltipText:
        'Процент выкупа по завершенным заказам в конкретный день, с учетом возвратов.\n' +
        '\n' +
        'Например, если за 01.02.25 было 100 заказов, то далее мы смотрим сколько выкупов и возвратов было именно по этим заказам за этот день. Товары в пути (незавершенные) не учитываются.\n' +
        '\n' +
        'Данные динамически обновляются по мере приходов выкупов и возвратов.',
      showSortIcon: false,
      thClassName: clsx(ransomPercentageThClassName, '!border-b-1 !border-b-gray-600'),
      tdClassName: ransomPercentageTdClassName,
      headerLabel: 'На дату заказа',
      getExportValue: (cell) => {
        const raw = cell.getValue();
        const value = getNumericValue(raw);
        return value !== null ? (formatPercent(value) ?? '') : '';
      },
    },
    cell: ({ getValue, table }) => {
      const value = getValue();
      const numberValue = getNumericValue(value);
      const gradientRatio = getGradientRatio(value);
      const { min, max } = getBuyoutPercentMinMax(table.options.data, 'buyoutPercentDay');
      const { min: gradientMin, max: gradientMax } = getBuyoutPercentGradientMinMax(
        table.options.data,
        'buyoutPercentDay',
      );
      const cellBackgroundColor =
        getBuyoutPercentColorByGradient(gradientRatio, gradientMin, gradientMax) ??
        getBuyoutPercentColor(numberValue, min, max);

      return (
        <div
          className="flex justify-center text-center items-center h-full w-full"
          style={{ backgroundColor: cellBackgroundColor ?? undefined }}
        >
          {formatPercent(numberValue)}
        </div>
      );
    },
  }),
];

const ransomPercentageColumnIds = ['buyout_percent_month', 'buyout_percent_day'];

export const ransomPercentageBlock: ChecklistTableBlock<ChecklistRow> = {
  id: 'ransom_percentage',
  section: {
    id: 'ransom_percentage_section',
    label: '% Выкупа',
    barColor: 'var(--color-purple-100)',
    defaultExpanded: true,
    barMarginLeft: 0,
    barHeaderHeight: 105,
    columnIds: ransomPercentageColumnIds,
  },
  columns: ransomPercentageColumns as ColumnDef<ChecklistRow>[],
};
