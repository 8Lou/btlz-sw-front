import type { ReactNode } from 'react';
import clsx from 'clsx';
import type { ColumnDef } from '@tanstack/react-table';
import type { PlanningTableBlock } from '../types';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { columnHelper, SORT_ICON_COLUMN_WIDTH, WIDTHS } from '../utils';
import { CELL_FORMAT, type CellFormat } from '../constants';
import {
  formatCurrencyRubNullable,
  formatFractionPercentNullable,
  parseRubValue,
} from '@/utils/format';
import { parsePercentInput } from '../lib/parsers';
import EditableCell from '../../ui/cells/EditableCell';
import InfoTooltip from '@/shared/ui/tooltip/InfoTooltip';
import { getMarginBackgroundColor, getColumnMinMax, headerWithBreak } from './lib';
import { PLAN_MONTH_INPUT_LIMITS, withMaxValue } from '../inputLimits';

/** Значение для отображения/редактирования: API может отдать строку, пока нормализация строки не прошла. */
function planningCellNumericValue(raw: unknown): number | null {
  if (raw === null || raw === undefined) return null;

  if (typeof raw === 'number' && Number.isFinite(raw)) return raw;

  if (typeof raw === 'string') {
    const s = raw.trim();

    if (!s) return null;

    const n = Number(s.replace(',', '.'));

    return Number.isFinite(n) ? n : null;
  }

  return null;
}

const STYLES = {
  cell: clsx('w-full h-full flex items-center justify-center', '!bg-gray-100'),
  thBase: clsx(
    '!bg-green-100 !font-sans !p-0 [&::before]:hidden !font-medium !text-sm !text-center',
    '!whitespace-normal !break-words !leading-[120%] !overflow-visible !min-w-0',
  ),
  tdBase: clsx('!p-0 !text-center !font-sans !text-sm', '!bg-white'),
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
  /** false — только расчётные ячейки (маржа); иначе клик и EditableCell */
  editable: boolean;
  maxValue?: number;
}

const PROFIT_PLANNING_MAIN_COLUMNS: PlanProfitingColumnConfig[] = [
  {
    id: 'price_before_spp',
    header: headerWithBreak('Цена до', 'СПП'),
    extendedFieldName: 'priceBeforeSpp',
    format: CELL_FORMAT.RUB,
    editable: true,
    maxValue: PLAN_MONTH_INPUT_LIMITS.priceRub,
  },
  {
    id: 'spp',
    header: 'СПП',
    fieldName: 'spp',
    format: CELL_FORMAT.PERCENT,
    editable: true,
    maxValue: PLAN_MONTH_INPUT_LIMITS.percent,
  },
  {
    id: 'price_with_spp',
    header: 'Цена с СПП',
    extendedFieldName: 'priceWithSpp',
    format: CELL_FORMAT.RUB,
    editable: true,
    maxValue: PLAN_MONTH_INPUT_LIMITS.priceRub,
  },
  {
    id: 'buyout_percent',
    header: 'Процент\nвыкупа',
    fieldName: 'buyoutPercent',
    format: CELL_FORMAT.PERCENT,
    editable: true,
    maxValue: PLAN_MONTH_INPUT_LIMITS.percent,
  },
];

const PROFIT_PLANNING_EXPENSE_COLUMNS: PlanProfitingColumnConfig[] = [
  {
    id: 'sebes_rub',
    header: headerWithBreak('Себестоим', 'ость'),
    fieldName: 'sebesRub',
    format: CELL_FORMAT.RUB,
    editable: true,
    maxValue: PLAN_MONTH_INPUT_LIMITS.priceRub,
  },
  {
    id: 'markirovka_rub',
    header: headerWithBreak('Маркиро', 'вка'),
    fieldName: 'markirovkaRub',
    format: CELL_FORMAT.RUB,
    editable: true,
    maxValue: PLAN_MONTH_INPUT_LIMITS.smallExpenseRub,
  },
  {
    id: 'perc_mp',
    header: headerWithBreak('Комиссия', 'МП'),
    fieldName: 'percMp',
    format: CELL_FORMAT.PERCENT,
    editable: true,
    maxValue: PLAN_MONTH_INPUT_LIMITS.percent,
  },
  {
    id: 'delivery_mp',
    header: 'Логистика',
    fieldName: 'deliveryMpWithBuyoutRub',
    format: CELL_FORMAT.RUB,
    editable: true,
    maxValue: PLAN_MONTH_INPUT_LIMITS.smallExpenseRub,
  },
  {
    id: 'hranenie_rub',
    header: 'Хранение',
    fieldName: 'hranenieRub',
    format: CELL_FORMAT.RUB,
    editable: true,
    maxValue: PLAN_MONTH_INPUT_LIMITS.smallExpenseRub,
  },
  {
    id: 'acquiring_perc',
    header: 'Эквайринг',
    fieldName: 'acquiringPerc',
    format: CELL_FORMAT.PERCENT,
    editable: true,
    maxValue: PLAN_MONTH_INPUT_LIMITS.percent,
  },
  {
    id: 'tax_total_perc',
    header: 'Общий\nпроцент\nналога',
    fieldName: 'taxTotalPerc',
    format: CELL_FORMAT.PERCENT,
    editable: true,
    maxValue: PLAN_MONTH_INPUT_LIMITS.percent,
  },
  {
    id: 'priemka_rub',
    header: 'Приемка',
    fieldName: 'priemkaRub',
    format: CELL_FORMAT.RUB,
    editable: true,
    maxValue: PLAN_MONTH_INPUT_LIMITS.smallExpenseRub,
  },
  {
    id: 'additional_costs',
    header: headerWithBreak('Доп.', 'Расходы'),
    fieldName: 'additionalCosts',
    format: CELL_FORMAT.RUB,
    editable: true,
    maxValue: PLAN_MONTH_INPUT_LIMITS.smallExpenseRub,
  },
];

const PROFIT_PLANNING_MARGIN_COLUMNS: PlanProfitingColumnConfig[] = [
  {
    id: 'margin_before_drr',
    header: () => (
      <InfoTooltip
        text="Рассчитывается на основе Средней цены до СПП"
        position="bottom"
        delay={300}
        className="flex! items-center! justify-center! w-full!"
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
        text="Рассчитывается на основе Средней цены до СПП"
        position="bottom"
        delay={300}
        className="flex! items-center! justify-center! w-full!"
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

function getPlanProfitingParseValue(config: PlanProfitingColumnConfig) {
  const parseValue = config.format === CELL_FORMAT.PERCENT ? parsePercentInput : parseRubValue;

  return config.maxValue === undefined ? parseValue : withMaxValue(parseValue, config.maxValue);
}

const createPlanProfitingColumn = (
  config: PlanProfitingColumnConfig,
  options?: { thBgClass?: string; spanAllRows?: boolean },
) =>
  columnHelper.accessor((row: MonthlyPlanningRow) => getRowValue(row, config), {
    id: config.id,
    header: typeof config.header === 'function' ? config.header : config.header,
    size: WIDTHS.XSM + SORT_ICON_COLUMN_WIDTH,
    meta: {
      showSortIcon: true,
      ...(options?.spanAllRows && { spanAllRows: true }),
      ...((config.id === 'margin_before_drr' || config.id === 'margin_with_drr') && {
        tooltipText: true,
      }),
      thClassName: clsx(STYLES.thBase, '!border-b !border-b-gray-600', options?.thBgClass),
      tdClassName: clsx(
        STYLES.tdBase,
        config.id === 'additional_costs' && '!border-r !border-r-gray-600',
      ),
      ...(config.editable && {
        fieldName: (config.fieldName ?? config.extendedFieldName) as string,
        parseValue: getPlanProfitingParseValue(config),
      }),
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
      const rawValue = planningCellNumericValue(rawAny);

      const isMarginColumn = config.id === 'margin_before_drr' || config.id === 'margin_with_drr';

      let marginBgColor: string | null = null;

      if (isMarginColumn && rawValue != null) {
        const range = getColumnMinMax(ctx);
        const max = range?.max ?? 0;

        marginBgColor = getMarginBackgroundColor(rawValue, max);
      }

      if (!config.editable) {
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
          cell={ctx.cell}
          fieldName={fieldName}
          formatValue={formatValue}
          parseValue={parseValue}
          maxValue={config.maxValue}
        />
      );
    },
  });

const planProfitingMainGroupColumn = columnHelper.group({
  id: 'profit_planing_main_section',
  header: 'Планирование Прибыли',
  meta: {
    thClassName: clsx(STYLES.thBase, '!border-b !border-gray-300'),
  },
  columns: PROFIT_PLANNING_MAIN_COLUMNS.map((c) => createPlanProfitingColumn(c)),
});

const PROFIT_PLANNING_EXPENSE_COLUMN_IDS = PROFIT_PLANNING_EXPENSE_COLUMNS.map((c) => c.id);

const planProfitingExpensesGroupColumn = columnHelper.group({
  id: 'profit_planing_expenses_section',
  header: 'Расходы на 1 шт.',
  meta: {
    thClassName: clsx(STYLES.thBase, '!border-b !border-gray-300'),
  },
  columns: PROFIT_PLANNING_EXPENSE_COLUMNS.map((c) => createPlanProfitingColumn(c)),
});

const planProfitingMarginColumns = PROFIT_PLANNING_MARGIN_COLUMNS.map((c) =>
  createPlanProfitingColumn(c, { thBgClass: '!bg-green-100', spanAllRows: true }),
);

export const planProfitingMainBlock: PlanningTableBlock<MonthlyPlanningRow> = {
  id: 'profit_planing_main',
  columns: [planProfitingMainGroupColumn] as ColumnDef<MonthlyPlanningRow>[],
};

export const planProfitingExpensesBlock: PlanningTableBlock<MonthlyPlanningRow> = {
  id: 'profit_planing_expenses',
  section: {
    id: 'profit_planing_per_unit_expenses',
    label: 'Расходы на 1 шт.',
    barColor: 'var(--color-green-100)',
    defaultExpanded: false,
    columnIds: PROFIT_PLANNING_EXPENSE_COLUMN_IDS,
  },
  columns: [planProfitingExpensesGroupColumn] as ColumnDef<MonthlyPlanningRow>[],
};

export const planProfitingMarginsBlock: PlanningTableBlock<MonthlyPlanningRow> = {
  id: 'profit_planing_margins',
  columns: planProfitingMarginColumns as ColumnDef<MonthlyPlanningRow>[],
};
