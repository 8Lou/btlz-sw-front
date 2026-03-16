import type { ReactNode } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import type { PlanningTableBlock } from '../types';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { columnHelper, WIDTHS } from '../utils';
import { CELL_FORMAT, type CellFormat } from '../constants';
import { formatCurrencyRubNullable, formatFractionPercentNullable } from '@/utils/format';
import { parsePercentInput } from '../lib/parsers';
import EditableCell from '../../ui/cells/EditableCell';
import InfoTooltip from '@/shared/ui/tooltip/InfoTooltip';
import { getMarginBackgroundColor, getColumnMinMax, headerWithBreak } from './lib';

const STYLES = {
  cell: 'w-full h-full flex items-center justify-center !bg-gray-light',
  thBase:
    '!bg-lavender !font-sans !p-0 [&::before]:hidden !font-medium !text-sm !text-center !whitespace-normal !break-words !leading-[120%] !overflow-visible !min-w-0',
  tdBase: '!p-0 !text-center !font-sans !text-sm !bg-white',
} as const;

type PlanProfitingFieldName =
  | 'avgPrice'
  | 'buyoutPercent'
  | 'sebesRub'
  | 'markirovkaRub'
  | 'percMp'
  | 'deliveryMpWithBuyoutRub'
  | 'hranenieRub'
  | 'acquiringPerc'
  | 'taxTotalPerc'
  | 'priemkaRub'
  | 'additionalCosts'
  | 'spp';

type PlanProfitingExtendedFieldName =
  | 'priceBeforeSpp'
  | 'priceWithSpp'
  | 'marginBeforeDrr'
  | 'marginWithDrr';

interface PlanProfitingColumnConfig {
  id: string;
  header: string | (() => ReactNode);
  fieldName?: PlanProfitingFieldName;
  extendedFieldName?: PlanProfitingExtendedFieldName;
  format: CellFormat;
  editable?: boolean;
}

const PROFIT_PLANING_COLUMNS: PlanProfitingColumnConfig[] = [
  {
    id: 'price_before_spp',
    header: headerWithBreak('Цена до', 'СПП'),
    extendedFieldName: 'priceBeforeSpp',
    format: CELL_FORMAT.RUB,
  },
  { id: 'spp', header: 'СПП', fieldName: 'spp', format: CELL_FORMAT.PERCENT },
  {
    id: 'price_with_spp',
    header: 'Цена с СПП',
    extendedFieldName: 'priceWithSpp',
    format: CELL_FORMAT.RUB,
  },
  {
    id: 'buyout_percent',
    header: 'Процент выкупа',
    fieldName: 'buyoutPercent',
    format: CELL_FORMAT.PERCENT,
  },
  {
    id: 'sebes_rub',
    header: headerWithBreak('Себестоим', 'ость'),
    fieldName: 'sebesRub',
    format: CELL_FORMAT.RUB,
  },
  {
    id: 'markirovka_rub',
    header: headerWithBreak('Маркиро', 'вка'),
    fieldName: 'markirovkaRub',
    format: CELL_FORMAT.RUB,
  },
  {
    id: 'perc_mp',
    header: headerWithBreak('Комиссия', 'МП'),
    fieldName: 'percMp',
    format: CELL_FORMAT.PERCENT,
  },
  {
    id: 'delivery_mp',
    header: 'Логистика',
    fieldName: 'deliveryMpWithBuyoutRub',
    format: CELL_FORMAT.RUB,
  },
  { id: 'hranenie_rub', header: 'Хранение', fieldName: 'hranenieRub', format: CELL_FORMAT.RUB },
  {
    id: 'acquiring_perc',
    header: 'Эквайринг',
    fieldName: 'acquiringPerc',
    format: CELL_FORMAT.PERCENT,
  },
  {
    id: 'tax_total_perc',
    header: 'Общий процент налога',
    fieldName: 'taxTotalPerc',
    format: CELL_FORMAT.PERCENT,
  },
  { id: 'priemka_rub', header: 'Приемка', fieldName: 'priemkaRub', format: CELL_FORMAT.RUB },
  {
    id: 'additional_costs',
    header: headerWithBreak('Доп.', 'Расходы'),
    fieldName: 'additionalCosts',
    format: CELL_FORMAT.RUB,
  },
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
    extendedFieldName: 'marginBeforeDrr',
    format: CELL_FORMAT.PERCENT,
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
    extendedFieldName: 'marginWithDrr',
    format: CELL_FORMAT.PERCENT,
    editable: false,
  },
];

function getRowValue(
  row: MonthlyPlanningRow,
  config: PlanProfitingColumnConfig,
): number | null | undefined {
  if (config.fieldName) {
    return row[config.fieldName];
  }
  if (config.extendedFieldName) {
    return row[config.extendedFieldName];
  }
  return null;
}

const createPlanProfitingColumn = (config: PlanProfitingColumnConfig) =>
  columnHelper.accessor((row: MonthlyPlanningRow) => getRowValue(row, config), {
    id: config.id,
    header: typeof config.header === 'function' ? config.header : config.header,
    size: WIDTHS.SM,
    enableSorting: false,
    meta: {
      thClassName: `${STYLES.thBase} !border-b !border-b-gray`,
      tdClassName: `${STYLES.tdBase}`,
      getExportValue: (cell) => {
        const raw = cell.getValue();
        if (typeof raw !== 'number') return '';
        return config.format === CELL_FORMAT.RUB
          ? (formatCurrencyRubNullable(raw) ?? '')
          : (formatFractionPercentNullable(raw, 2) ?? '');
      },
    },
    cell: (ctx) => {
      const rawAny = ctx.getValue();
      const rawValue = typeof rawAny === 'number' ? rawAny : null;

      const isMarginColumn = config.id === 'margin_before_drr' || config.id === 'margin_with_drr';

      let marginBgColor: string | null = null;

      if (isMarginColumn && rawValue != null) {
        const range = getColumnMinMax(ctx);
        const min = range?.min ?? 0;
        const max = range?.max ?? 1;
        marginBgColor = getMarginBackgroundColor(rawValue, min, max);
      }

      if (config.editable === false) {
        const formatted =
          config.format === CELL_FORMAT.RUB
            ? formatCurrencyRubNullable(rawValue)
            : formatFractionPercentNullable(rawValue, 2);
        return (
          <div
            className={
              marginBgColor ? 'w-full h-full flex items-center justify-center' : STYLES.cell
            }
            style={marginBgColor ? { backgroundColor: marginBgColor } : undefined}
          >
            {formatted}
          </div>
        );
      }
      const fieldName = (config.fieldName ?? config.extendedFieldName) as keyof MonthlyPlanningRow;
      const formatValue =
        config.format === CELL_FORMAT.RUB
          ? formatCurrencyRubNullable
          : (v?: string | number | null) => formatFractionPercentNullable(v, 2);
      const parseValue = config.format === CELL_FORMAT.PERCENT ? parsePercentInput : undefined;

      return (
        <EditableCell
          value={rawValue ?? null}
          nmId={ctx.row.original.nmId}
          fieldName={fieldName}
          cellId={ctx.cell.id}
          formatValue={formatValue}
          parseValue={parseValue}
        />
      );
    },
  });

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
