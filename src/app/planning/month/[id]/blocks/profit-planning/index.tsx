import type { ReactNode } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import type { PlanningTableBlock } from '../types';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { columnHelper, WIDTHS } from '../utils';
import { formatCurrencyRub, formatPercent } from '@/utils/format';
import { parsePercentInput } from '../lib/parsers';
import EditableCell from '../../ui/cells/EditableCell';
import InfoTooltip from '@/shared/ui/tooltip/InfoTooltip';
import { getMarginBackgroundColor, getColumnMinMax, headerWithBreak } from './lib';
import { getMockPlanningValue } from '@/app/planning/month/mocks/getMockPlanningValue';

const STYLES = {
  cell: 'w-full h-full flex items-center justify-center !bg-gray-light',
  thBase:
    '!bg-lavender !font-sans !p-0 [&::before]:hidden !font-medium !text-sm !text-center !whitespace-normal !break-words !leading-[120%] !overflow-visible !min-w-0',
  tdBase: '!p-0 !text-center !font-sans !text-sm !bg-white',
} as const;

type PlanProfitingFieldName =
  | 'avg_price'
  | 'buyout_percent'
  | 'sebes_rub'
  | 'markirovka_rub'
  | 'perc_mp'
  | 'delivery_mp_with_buyout_rub'
  | 'hranenie_rub'
  | 'acquiring_perc'
  | 'tax_total_perc'
  | 'priemka_rub'
  | 'additional_costs'
  | 'spp'
  | 'profit_plan_margin_percent';

interface PlanProfitingColumnConfig {
  id: string;
  header: string | (() => ReactNode);
  fieldName?: PlanProfitingFieldName;
  extendedFieldName?: string;
  format: 'rub' | 'percent';
  editable?: boolean;
}

const PROFIT_PLANING_COLUMNS: PlanProfitingColumnConfig[] = [
  { id: 'price_before_spp', header: headerWithBreak('Цена до', 'СПП'), extendedFieldName: 'price_before_spp', format: 'rub' },
  { id: 'spp', header: 'СПП', fieldName: 'spp', format: 'rub' },
  { id: 'price_with_spp', header: 'Цена с СПП', extendedFieldName: 'price_with_spp', format: 'rub' },
  { id: 'buyout_percent', header: 'Процент выкупа', fieldName: 'buyout_percent', format: 'percent' },
  { id: 'sebes_rub', header: headerWithBreak('Себестоим', 'ость'), fieldName: 'sebes_rub', format: 'rub' },
  { id: 'markirovka_rub', header: headerWithBreak('Маркиро', 'вка'), fieldName: 'markirovka_rub', format: 'rub' },
  { id: 'perc_mp', header: headerWithBreak('Комиссия','МП'), fieldName: 'perc_mp', format: 'percent' },
  { id: 'delivery_mp', header: 'Логистика', fieldName: 'delivery_mp_with_buyout_rub', format: 'rub' },
  { id: 'hranenie_rub', header: 'Хранение', fieldName: 'hranenie_rub', format: 'rub' },
  { id: 'acquiring_perc', header: 'Эквайринг', fieldName: 'acquiring_perc', format: 'percent' },
  { id: 'tax_total_perc', header: 'Общий процент налога', fieldName: 'tax_total_perc', format: 'percent' },
  { id: 'priemka_rub', header: 'Приемка', fieldName: 'priemka_rub', format: 'rub' },
  { id: 'additional_costs', header: headerWithBreak('Доп.', 'Расходы'), fieldName: 'additional_costs', format: 'rub' },
  {
    id: 'margin_before_drr',
    header: () => (
      <InfoTooltip
        text="Рассчитывается на основе средней цены в столбце AJ"
        position="bottom"
        delay={300}
        className="!flex !items-center !justify-center !w-full"
        textWrap
      >
        <span>{headerWithBreak('Маржа', 'до ДРР')()}</span>
      </InfoTooltip>
    ),
    extendedFieldName: 'margin_before_drr',
    format: 'percent',
    editable: false,
  },
  {
    id: 'margin_with_drr',
    header: () => (
      <InfoTooltip
        text="Рассчитывается на основе средней цены в столбце AJ"
        position="bottom"
        delay={300}
        className="!flex !items-center !justify-center !w-full"
        textWrap
      >
        <span>{headerWithBreak('Маржа', 'с ДРР')()}</span>
      </InfoTooltip>
    ),
    extendedFieldName: 'margin_with_drr',
    format: 'percent',
    editable: false,
  },
];

function getRowValue(
  row: MonthlyPlanningRow,
  config: PlanProfitingColumnConfig,
): number | null | undefined {
  let value: number | null | undefined;
  if (config.fieldName) {
    value = row[config.fieldName];
  } else if (config.extendedFieldName) {
    value = (row as unknown as Record<string, number | null | undefined>)[config.extendedFieldName];
  }
  if (value == null) return getMockPlanningValue(config.id, row.nm_id);
  return value;
}

const createPlanProfitingColumn = (config: PlanProfitingColumnConfig) =>
  columnHelper.accessor(
    (row: MonthlyPlanningRow) => getRowValue(row, config),
    {
      id: config.id,
      header: typeof config.header === 'function' ? config.header : config.header,
      size: WIDTHS.SM,
      enableSorting: false,
      meta: {
        thClassName: `${STYLES.thBase} !border-b !border-b-gray`,
        tdClassName: `${STYLES.tdBase}`,
      },
      cell: (ctx) => {
        const rawValue = ctx.getValue() as number | null | undefined;
        const value = rawValue ?? 0;

        const isMarginColumn =
          config.id === 'margin_before_drr' || config.id === 'margin_with_drr';

        let marginBgColor: string | null = null;

        if (isMarginColumn) {
          const range = getColumnMinMax(ctx);
          const min = range?.min ?? 0;
          const max = range?.max ?? 1;
          marginBgColor = getMarginBackgroundColor(rawValue ?? 0, min, max);
        }

        if (config.editable === false) {
          const formatted =
            config.format === 'rub'
              ? formatCurrencyRub(value)
              : formatPercent(value, 2);
          return (
            <div
              className={marginBgColor ? 'w-full h-full flex items-center justify-center' : STYLES.cell}
              style={marginBgColor ? { backgroundColor: marginBgColor } : undefined}
            >
              {formatted}
            </div>
          );
        }
        const fieldName = (config.fieldName ?? config.extendedFieldName) as keyof MonthlyPlanningRow;
        return (
          <EditableCell
            value={value ?? null}
            nmId={ctx.row.original.nm_id}
            fieldName={fieldName}
            cellId={ctx.cell.id}
            formatValue={config.format === 'rub' ? formatCurrencyRub : (v) => formatPercent(v, 2)}
            parseValue={
              config.format === 'percent'
                ? parsePercentInput
                : undefined
            }
          />
        );
      },
    },
  );

const planProfitingBlockColumns = PROFIT_PLANING_COLUMNS.map((c) => createPlanProfitingColumn(c));

const planProfitingGroupColumn = columnHelper.group({
  id: 'profit_planing_section',
  header: 'Планирование Прибыли',
  meta: {
    thClassName: `${STYLES.thBase} !border-b !border-gray-300`,
  },
  columns: planProfitingBlockColumns,
});

export const planProfitingBlock: PlanningTableBlock<MonthlyPlanningRow> = {
  id: 'profit_planing',
  columns: [planProfitingGroupColumn] as ColumnDef<MonthlyPlanningRow>[],
};
