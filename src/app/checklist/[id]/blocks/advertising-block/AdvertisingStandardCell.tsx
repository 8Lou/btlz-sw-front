import clsx from 'clsx';
import { formatCurrencyRub, formatCurrencyRubNullable, formatNumber } from '@/utils/format';
import { ChecklistRow } from '@/app/checklist/[id]/model/ChecklistRow';
import { CELL_FORMAT } from '@/app/planning/month/[id]/blocks/constants';
import type { CellFormat } from '@/shared/ui/table/cells/editable';
import type { FlatRateFieldName } from './config';
import {
  getFlatRateClicksAutoColor,
  getFlatRateClicksManualColor,
  getFlatRateClicksRsAutoColor,
  getFlatRateClicksRsManualColor,
  getFlatRateClicksSearchAutoColor,
  getFlatRateClicksSearchManualColor,
  getFlatRateCpcAutoClassName,
  getFlatRateCpcManualClassName,
  getFlatRateCpcRsAutoClassName,
  getFlatRateCpcRsManualClassName,
  getFlatRateCpcSearchAutoClassName,
  getFlatRateCpcSearchManualClassName,
} from './config';
import type { GradientValue } from '@/app/checklist/[id]/model/checklist.types';

type FlatRateNumericValue = number | GradientValue | null | undefined;

interface Props {
  value: FlatRateNumericValue;
  format: CellFormat;
  fractionDigits?: number;
  fieldName: FlatRateFieldName;
  row: ChecklistRow;
  rows: ChecklistRow[];
  className?: string;
}

const isGradientValue = (value: FlatRateNumericValue): value is GradientValue =>
  typeof value === 'object' &&
  value !== null &&
  'value' in value &&
  typeof value.value === 'number';

const getNumberValue = (value: FlatRateNumericValue): number | null => {
  if (typeof value === 'number') return value;
  if (isGradientValue(value)) return value.value;
  return null;
};

const getCpcColorClassName = (
  fieldName: FlatRateFieldName,
  value: number | null,
  row: ChecklistRow,
): string => {
  switch (fieldName) {
    case 'cpcRsAuto':
      return getFlatRateCpcRsAutoClassName(value, getNumberValue(row.cpcAuto));
    case 'cpcAuto':
      return getFlatRateCpcAutoClassName(value, getNumberValue(row.cpcRsAuto));
    case 'cpcSearchAuto':
      return getFlatRateCpcSearchAutoClassName(value, getNumberValue(row.cpcAuto));
    case 'cpcRsManual':
      return getFlatRateCpcRsManualClassName(value, getNumberValue(row.cpcManual));
    case 'cpcManual':
      return getFlatRateCpcManualClassName(value, getNumberValue(row.cpcRsManual));
    case 'cpcSearchManual':
      return getFlatRateCpcSearchManualClassName(value, getNumberValue(row.cpcManual));
    default:
      return '';
  }
};

const getClicksValue = (fieldName: FlatRateFieldName, row: ChecklistRow): number | null => {
  switch (fieldName) {
    case 'clicksRsAuto':
      return getNumberValue(row.clicksRsAuto);
    case 'clicksAuto':
      return getNumberValue(row.clicksAuto);
    case 'clicksSearchAuto':
      return getNumberValue(row.clicksSearchAuto);
    case 'clicksRsManual':
      return getNumberValue(row.clicksRsManual);
    case 'clicksManual':
      return getNumberValue(row.clicksManual);
    case 'clicksSearchManual':
      return getNumberValue(row.clicksSearchManual);
    default:
      return null;
  }
};

const getClicksColor = (
  fieldName: FlatRateFieldName,
  value: number | null,
  minValue: number | null,
  maxValue: number | null,
): string | null => {
  switch (fieldName) {
    case 'clicksRsAuto':
      return getFlatRateClicksRsAutoColor(value, minValue, maxValue);
    case 'clicksAuto':
      return getFlatRateClicksAutoColor(value, minValue, maxValue);
    case 'clicksSearchAuto':
      return getFlatRateClicksSearchAutoColor(value, minValue, maxValue);
    case 'clicksRsManual':
      return getFlatRateClicksRsManualColor(value, minValue, maxValue);
    case 'clicksManual':
      return getFlatRateClicksManualColor(value, minValue, maxValue);
    case 'clicksSearchManual':
      return getFlatRateClicksSearchManualColor(value, minValue, maxValue);
    default:
      return null;
  }
};

const formatCellValue = (
  value: number | null,
  format: CellFormat,
  fractionDigits?: number,
): string => {
  if (format !== CELL_FORMAT.RUB) {
    return formatNumber(value);
  }

  if (fractionDigits !== undefined) {
    return formatCurrencyRub(value, fractionDigits, fractionDigits);
  }

  return formatCurrencyRubNullable(value);
};

export const AdvertisingStandardCell = ({
  value: rawValue,
  format,
  fractionDigits,
  fieldName,
  row,
  rows,
  className,
}: Props) => {
  const value = getNumberValue(rawValue);
  const formattedValue = formatCellValue(value, format, fractionDigits);
  const cpcColorClassName = getCpcColorClassName(fieldName, value, row);
  const clicksValues = rows.reduce<number[]>((acc, tableRow) => {
    const rowValue = getClicksValue(fieldName, tableRow);

    if (rowValue !== null && rowValue !== 0) {
      acc.push(rowValue);
    }

    return acc;
  }, []);
  const clicksMinValue = clicksValues.length ? Math.min(...clicksValues) : null;
  const clicksMaxValue = clicksValues.length ? Math.max(...clicksValues) : null;
  const clicksColor = getClicksColor(fieldName, value, clicksMinValue, clicksMaxValue);
  const hasConditionalCellBg = Boolean(cpcColorClassName) || Boolean(clicksColor);

  return (
    <div
      className={clsx(!hasConditionalCellBg && '!bg-gray-light', className, cpcColorClassName)}
      style={{ backgroundColor: clicksColor ?? undefined }}
    >
      {formattedValue}
    </div>
  );
};
