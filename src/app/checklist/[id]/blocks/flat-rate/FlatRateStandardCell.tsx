import clsx from 'clsx';
import { formatCurrencyRubNullable, formatNumber } from '@/utils/format';
import { ChecklistRow } from '@/app/checklist/[id]/model/ChecklistRow';
import { CELL_FORMAT } from '@/app/planning/month/[id]/blocks/constants';
import type { CellFormat } from '@/shared/ui/table/cells/editable';
import type { FlatRateFieldName } from './config';
import {
  getFlatRateClicksAutoColor,
  getFlatRateClicksRsAutoColor,
  getFlatRateCpcAutoClassName,
  getFlatRateCpcRsAutoClassName,
} from './config';
import type { GradientValue } from '@/app/checklist/[id]/model/checklist.types';

type FlatRateNumericValue = number | GradientValue | null | undefined;

interface FlatRateStandardCellProps {
  value: FlatRateNumericValue;
  format: CellFormat;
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

export const FlatRateStandardCell = ({
  value: rawValue,
  format,
  fieldName,
  row,
  rows,
  className,
}: FlatRateStandardCellProps) => {
  const value = getNumberValue(rawValue);
  const formattedValue =
    format === CELL_FORMAT.RUB ? formatCurrencyRubNullable(value) : formatNumber(value);
  const cpcColorClassName =
    fieldName === 'cpcRsAuto'
      ? getFlatRateCpcRsAutoClassName(value, getNumberValue(row.cpcAuto))
      : fieldName === 'cpcAuto'
        ? getFlatRateCpcAutoClassName(value, getNumberValue(row.cpcRsAuto))
        : '';
  const clicksValues =
    fieldName === 'clicksRsAuto'
      ? rows
          .map((tableRow) => getNumberValue(tableRow.clicksRsAuto))
          .filter((rowValue): rowValue is number => rowValue !== null && rowValue !== 0)
      : fieldName === 'clicksAuto'
        ? rows
            .map((tableRow) => getNumberValue(tableRow.clicksAuto))
            .filter((rowValue): rowValue is number => rowValue !== null && rowValue !== 0)
        : [];
  const clicksMinValue = clicksValues.length ? Math.min(...clicksValues) : null;
  const clicksMaxValue = clicksValues.length ? Math.max(...clicksValues) : null;
  const clicksColor =
    fieldName === 'clicksRsAuto'
      ? getFlatRateClicksRsAutoColor(value, clicksMinValue, clicksMaxValue)
      : fieldName === 'clicksAuto'
        ? getFlatRateClicksAutoColor(value, clicksMinValue, clicksMaxValue)
        : null;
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
