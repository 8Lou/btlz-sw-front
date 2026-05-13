import {
  formatCurrencyRub,
  formatCurrencyRubNullable,
  formatNumber,
  formatValueOrDash,
} from '@/utils/format';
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
  getFlatRateClicksPpcColor,
  getFlatRateCpmColorByGradient,
  getFlatRateCpmAutoColor,
  getFlatRateCpmManualColor,
  getFlatRateCpmRsAutoColor,
  getFlatRateCpmRsManualColor,
  getFlatRateCpmSearchAutoColor,
  getFlatRateCpmSearchManualColor,
  getFlatRateCpcShareColor,
  getFlatRateCpcShareColorByGradient,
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
  checklistMaxCpc?: number | null;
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

const getGradientRatio = (value: FlatRateNumericValue): number | null => {
  if (!isGradientValue(value)) return null;

  return typeof value.gradientValue === 'number' && Number.isFinite(value.gradientValue)
    ? value.gradientValue
    : null;
};

const getCpcNumeratorValue = (fieldName: FlatRateFieldName, row: ChecklistRow): number | null => {
  switch (fieldName) {
    case 'cpcRsAuto':
      return getNumberValue(row.cpcRsAuto);
    case 'cpcAuto':
      return getNumberValue(row.cpcAuto);
    case 'cpcSearchAuto':
      return getNumberValue(row.cpcSearchAuto);
    case 'cpcRsManual':
      return getNumberValue(row.cpcRsManual);
    case 'cpcManual':
      return getNumberValue(row.cpcManual);
    case 'cpcSearchManual':
      return getNumberValue(row.cpcSearchManual);
    case 'cpcPpc':
      return getNumberValue(row.cpcPpc);
    default:
      return null;
  }
};

const isCpcFieldName = (fieldName: FlatRateFieldName): boolean =>
  fieldName === 'cpcRsAuto' ||
  fieldName === 'cpcAuto' ||
  fieldName === 'cpcSearchAuto' ||
  fieldName === 'cpcRsManual' ||
  fieldName === 'cpcManual' ||
  fieldName === 'cpcSearchManual' ||
  fieldName === 'cpcPpc';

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
    case 'clicksPpc':
      return getNumberValue(row.clicksPpc);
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
    case 'clicksPpc':
      return getFlatRateClicksPpcColor(value, minValue, maxValue);
    default:
      return null;
  }
};

const getCpmValue = (fieldName: FlatRateFieldName, row: ChecklistRow): number | null => {
  switch (fieldName) {
    case 'cpmRsAuto':
      return getNumberValue(row.cpmRsAuto);
    case 'cpmAuto':
      return getNumberValue(row.cpmAuto);
    case 'cpmSearchAuto':
      return getNumberValue(row.cpmSearchAuto);
    case 'cpmRsManual':
      return getNumberValue(row.cpmRsManual);
    case 'cpmManual':
      return getNumberValue(row.cpmManual);
    case 'cpmSearchManual':
      return getNumberValue(row.cpmSearchManual);
    default:
      return null;
  }
};

const isCpmFieldName = (fieldName: FlatRateFieldName): boolean =>
  fieldName === 'cpmRsAuto' ||
  fieldName === 'cpmAuto' ||
  fieldName === 'cpmSearchAuto' ||
  fieldName === 'cpmRsManual' ||
  fieldName === 'cpmManual' ||
  fieldName === 'cpmSearchManual';

const getCpmColor = (
  fieldName: FlatRateFieldName,
  value: number | null,
  minValue: number | null,
  maxValue: number | null,
): string | null => {
  switch (fieldName) {
    case 'cpmRsAuto':
      return getFlatRateCpmRsAutoColor(value, minValue, maxValue);
    case 'cpmAuto':
      return getFlatRateCpmAutoColor(value, minValue, maxValue);
    case 'cpmSearchAuto':
      return getFlatRateCpmSearchAutoColor(value, minValue, maxValue);
    case 'cpmRsManual':
      return getFlatRateCpmRsManualColor(value, minValue, maxValue);
    case 'cpmManual':
      return getFlatRateCpmManualColor(value, minValue, maxValue);
    case 'cpmSearchManual':
      return getFlatRateCpmSearchManualColor(value, minValue, maxValue);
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

  return formatValueOrDash(value, (v) => formatCurrencyRubNullable(v));
};

export const AdvertisingStandardCell = ({
  value: rawValue,
  format,
  fractionDigits,
  fieldName,
  rows,
  checklistMaxCpc,
  className,
}: Props) => {
  const value = getNumberValue(rawValue);
  const gradientRatio = getGradientRatio(rawValue);
  const formattedValue = formatCellValue(value, format, fractionDigits);
  const cpcColor = (() => {
    if (!isCpcFieldName(fieldName)) return null;

    if (gradientRatio !== null) return getFlatRateCpcShareColorByGradient(gradientRatio);

    if (value === null || value === 0) return null;

    const cpcValues = rows.reduce<number[]>((acc, tableRow) => {
      const rowValue = getCpcNumeratorValue(fieldName, tableRow);

      if (rowValue !== null && Number.isFinite(rowValue)) acc.push(rowValue);

      return acc;
    }, []);
    const cpcMin = cpcValues.length ? Math.min(...cpcValues) : null;
    const cpcMax = cpcValues.length ? Math.max(...cpcValues) : null;

    return getFlatRateCpcShareColor(value, cpcMin, cpcMax, checklistMaxCpc);
  })();
  const clicksValues = rows.reduce<number[]>((acc, tableRow) => {
    const rowValue = getClicksValue(fieldName, tableRow);

    if (rowValue !== null && Number.isFinite(rowValue)) {
      acc.push(rowValue);
    }

    return acc;
  }, []);
  const clicksMinValue = clicksValues.length ? Math.min(...clicksValues) : null;
  const clicksMaxValue = clicksValues.length ? Math.max(...clicksValues) : null;
  const clicksColor = getClicksColor(fieldName, value, clicksMinValue, clicksMaxValue);
  const cpmValues = rows.reduce<number[]>((acc, tableRow) => {
    const rowValue = getCpmValue(fieldName, tableRow);

    if (rowValue !== null && Number.isFinite(rowValue)) {
      acc.push(rowValue);
    }

    return acc;
  }, []);
  const cpmMinValue = cpmValues.length ? Math.min(...cpmValues) : null;
  const cpmMaxValue = cpmValues.length ? Math.max(...cpmValues) : null;
  const cpmColor =
    gradientRatio !== null && isCpmFieldName(fieldName)
      ? getFlatRateCpmColorByGradient(gradientRatio)
      : getCpmColor(fieldName, value, cpmMinValue, cpmMaxValue);

  const cellBackgroundColor = clicksColor ?? cpmColor ?? cpcColor ?? undefined;

  return (
    <div className={className} style={{ backgroundColor: cellBackgroundColor }}>
      {formattedValue}
    </div>
  );
};
