import type { CellContext, ColumnDef, HeaderContext, TableMeta } from '@tanstack/react-table';
import clsx from 'clsx';
import {
  formatCurrencyRub,
  formatCurrencyRubNullable,
  formatNumber,
  formatPercent,
} from '@/utils/format';
import { columnHelper } from '@/app/checklist/[id]/columns/utils';
import type { ChecklistRow } from '@/app/checklist/[id]/model/ChecklistRow';
import type { ChecklistSummary } from '@/app/checklist/[id]/model/checklist.types';
import type {
  ConversionFormatContext,
  ConversionMetricColumnConfig,
  ConversionMetricFormat,
} from '@/app/checklist/[id]/blocks/conversions-block/conversionTypes';
import {
  CONVERSIONS_BASKET_METRIC_COLUMNS,
  CONVERSIONS_DEFERRED_METRIC_COLUMNS,
  CONVERSIONS_ORDERS_METRIC_COLUMNS,
} from '@/app/checklist/[id]/blocks/conversions-block/config';
import { getNumericColumnMinMaxPercentileUpper } from '@/shared/lib/table';
import { unwrapChecklistGradientRatio } from '@/app/checklist/[id]/model/unwrapChecklistNumeric';

const STYLES = {
  headerSub: 'h-8.75 flex items-center justify-center font-medium text-sm leading-[100%]',
  groupHeaderThBase:
    '[&::before]:hidden border-b! border-gray-300! h-8.75! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0!',
  cell: 'w-full h-full flex items-center justify-center',
  thBase: 'font-sans! p-0! [&::before]:hidden !overflow-visible flex min-h-0! h-full! flex-col',
  tdBase: 'h-10! p-0! text-center! font-sans! text-sm!',
} as const;

const TONES = {
  headerMainBgClass: '!bg-sky-150',
  headerSubBgClass: '!bg-sky-150',
} as const;

const getChecklistSummary = (
  tableMeta: (TableMeta<ChecklistRow> & { checklistSummary?: ChecklistSummary }) | undefined,
): ChecklistSummary | undefined => tableMeta?.checklistSummary;

const formatSummaryText = (raw: unknown, format: ConversionMetricFormat): string => {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) {
    if (format === 'currency') return formatCurrencyRub(0);
    if (format === 'fractionPercent') return formatPercent(0);
    return formatNumber(0, 0);
  }
  if (format === 'currency') return formatCurrencyRub(raw);
  if (format === 'fractionPercent') return formatPercent(raw);
  return formatNumber(raw, 0);
};

const formatCellText = (raw: unknown, format: ConversionMetricFormat): string => {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return '—';
  if (format === 'currency') return formatCurrencyRubNullable(raw) ?? '';
  if (format === 'fractionPercent') return formatPercent(raw);
  return formatNumber(raw, 0);
};

const exportCellValue = (raw: unknown, format: ConversionMetricFormat): string => {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return '';
  if (format === 'currency') return formatNumber(raw, 2);
  if (format === 'fractionPercent') return formatPercent(raw);
  return formatNumber(raw, 0);
};

const pickConditionalStyle = (
  ctx: ConversionFormatContext,
  rules: ConversionMetricColumnConfig['conditionalFormatting'],
) => {
  if (!rules?.length) return {};
  for (const rule of rules) {
    if (rule.when(ctx)) {
      const fromGetStyle = rule.getStyle?.(ctx);
      return {
        className: rule.cellClassName,
        style: { ...rule.style, ...fromGetStyle },
      };
    }
  }

  return {};
};

const renderHeader = (
  config: ConversionMetricColumnConfig,
  headerSubBgClass: string,
  context: HeaderContext<ChecklistRow, unknown>,
) => (
  <div className="relative flex min-h-0 h-full w-full flex-col" data-column-id={config.id}>
    <div className={clsx(headerSubBgClass, STYLES.headerSub, 'border-b! border-gray-300! h-8.75')}>
      <span className="pl-1">{config.headerLabel}</span>
    </div>
    <div className={clsx(headerSubBgClass, STYLES.headerSub, 'flex-1 min-h-0')}>
      <div className="w-full text-center">
        {formatSummaryText(
          config.summaryValue(getChecklistSummary(context.table.options.meta)),
          config.format,
        )}
      </div>
    </div>
  </div>
);

const createMetricColumn = (
  config: ConversionMetricColumnConfig,
  options: { headerSubBgClass: string; hideLeftBorder: boolean },
): ColumnDef<ChecklistRow> => {
  const { headerSubBgClass, hideLeftBorder } = options;
  const borderExtras = hideLeftBorder ? '!border-l-0' : undefined;

  return columnHelper.accessor((row: ChecklistRow) => config.rowValue(row) as unknown, {
    id: config.id,
    header: (context: HeaderContext<ChecklistRow, unknown>) =>
      renderHeader(config, headerSubBgClass, context),
    size: config.size ?? 90,
    enableSorting: true,
    meta: {
      thClassName: clsx(
        STYLES.thBase,
        headerSubBgClass,
        'border-l! border-l-gray-300!',
        borderExtras,
      ),
      tdClassName: clsx(STYLES.tdBase, borderExtras),
      tooltipText: config.tooltip,
      showSortIcon: false,
      getExportValue: (cell) => exportCellValue(cell.getValue(), config.format),
    },
    cell: (context: CellContext<ChecklistRow, unknown>) => {
      const raw = context.getValue();
      const text = formatCellText(raw, config.format);
      const rows = context.table.options.data;

      const {
        min: columnValueMin,
        max: columnValueMax,
        columnGradientScaleUpper,
      } = getNumericColumnMinMaxPercentileUpper(rows, config.rowValue, {
        excludeZero: config.numericRangeExcludeZero,
        gradientScalePercentile: config.gradientScalePercentile,
      });

      const tableMeta = context.table.options.meta;
      const gradientRatio = config.metricRaw
        ? unwrapChecklistGradientRatio(config.metricRaw(context.row.original))
        : null;
      const picked = pickConditionalStyle(
        {
          columnId: config.id,
          raw,
          gradientRatio,
          row: context.row.original,
          summary: getChecklistSummary(tableMeta),
          tableMeta,
          columnValueMin,
          columnValueMax,
          columnGradientScaleUpper,
        },
        config.conditionalFormatting,
      );

      const hasInlineBg = picked.style?.backgroundColor != null;
      return (
        <div
          className={clsx(!hasInlineBg && '!bg-gray-light', picked.className, STYLES.cell)}
          style={picked.style}
        >
          {text}
        </div>
      );
    },
  }) as ColumnDef<ChecklistRow>;
};

const mapSubgroupLeafColumns = (configs: ConversionMetricColumnConfig[]) =>
  configs.map((cfg, index) =>
    createMetricColumn(cfg, {
      headerSubBgClass: TONES.headerSubBgClass,
      hideLeftBorder: index > 0,
    }),
  );

export const conversionsDeferredGroupColumn = columnHelper.group({
  id: 'conversions_deferred',
  header: 'Отложенные',
  meta: {
    thClassName: clsx(TONES.headerMainBgClass, STYLES.groupHeaderThBase),
  },
  columns: mapSubgroupLeafColumns(CONVERSIONS_DEFERRED_METRIC_COLUMNS),
}) as ColumnDef<ChecklistRow>;

export const conversionsBasketGroupColumn = columnHelper.group({
  id: 'conversions_basket',
  header: 'Корзина',
  meta: {
    thClassName: clsx(TONES.headerMainBgClass, STYLES.groupHeaderThBase),
  },
  columns: mapSubgroupLeafColumns(CONVERSIONS_BASKET_METRIC_COLUMNS),
}) as ColumnDef<ChecklistRow>;

export const conversionsOrdersGroupColumn = columnHelper.group({
  id: 'conversions_orders',
  header: 'Заказов',
  meta: {
    thClassName: clsx(TONES.headerMainBgClass, STYLES.groupHeaderThBase),
  },
  columns: mapSubgroupLeafColumns(CONVERSIONS_ORDERS_METRIC_COLUMNS),
}) as ColumnDef<ChecklistRow>;
