/**
 * TODO: Этот блок почти полностью скопирован с ../advertising-block
 * Не был вынесен в shared слой для сохранения KISS
 * В будущем должен быть проведен рефакторинг для сохранения DRY
 */

import { ChecklistRow } from '@/app/checklist/[id]/model/ChecklistRow';
import { CELL_FORMAT, CellFormat } from '@/app/planning/month/[id]/blocks/constants';
import SortIcon from '@/shared/ui/table/SortIcon';
import {
  formatCurrencyRub,
  formatCurrencyRubNullable,
  formatFractionPercentNullable,
  formatNumber,
} from '@/utils/format';
import type { TableMeta } from '@tanstack/react-table';
import { ChecklistSummary } from '../../model/checklist.types';

const STYLES = {
  cell: 'w-full h-full flex items-center justify-center',
} as const;

export const formatSummaryValue = (
  value: number | null | undefined,
  format: CellFormat,
  fractionDigits?: number,
): string => {
  let emptyValueByFormat = '0';

  if (format === CELL_FORMAT.RUB) {
    emptyValueByFormat =
      fractionDigits !== undefined ? formatCurrencyRub(0, fractionDigits, fractionDigits) : '0 ₽';
  }

  if (format === CELL_FORMAT.PERCENT) {
    emptyValueByFormat = '0,00%';
  }

  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return emptyValueByFormat;
  }

  if (format === CELL_FORMAT.RUB) {
    if (fractionDigits !== undefined) {
      return formatCurrencyRub(value, fractionDigits, fractionDigits);
    }

    return formatCurrencyRubNullable(value) ?? emptyValueByFormat;
  }

  if (format === CELL_FORMAT.PERCENT) {
    return formatFractionPercentNullable(value, fractionDigits ?? 2) ?? emptyValueByFormat;
  }

  return formatNumber(value, fractionDigits) ?? emptyValueByFormat;
};

export const renderSortableHeaderTitle = (
  title: string,
  sortState: 'asc' | 'desc' | 'none',
  showSortIcon: boolean = true,
) => (
  <div className={STYLES.cell}>
    <span className="pl-1">{title}</span>
    {showSortIcon ? (
      <span className="pl-1">
        <SortIcon width={14} height={14} sortState={sortState} />
      </span>
    ) : null}
  </div>
);

export const renderSummaryHeader = (
  summary: ChecklistSummary | undefined,
  fieldName: keyof ChecklistSummary,
  format: CellFormat,
  fractionDigits?: number,
) => {
  const value = summary?.[fieldName];

  return (
    <div className="w-full text-center">{formatSummaryValue(value, format, fractionDigits)}</div>
  );
};

export const getChecklistSummary = (
  tableMeta: TableMeta<ChecklistRow> | undefined,
): ChecklistSummary | undefined =>
  (tableMeta as (TableMeta<ChecklistRow> & { checklistSummary?: ChecklistSummary }) | undefined)
    ?.checklistSummary;
