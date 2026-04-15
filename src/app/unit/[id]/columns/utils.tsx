import { UnitRow } from '@/app/unit/[id]/model';
import { COLOR_SCALES } from '@/shared/ui/table/cells/colorScale';
import { createColumnHelper } from '@tanstack/react-table';

export const columnHelper = createColumnHelper<UnitRow>();

export const separator = (name: string) => {
  return columnHelper.display({
    id: name,
    header: () => <></>,
    cell: () => <></>,
    size: 16,
    minSize: 16,
    maxSize: 16,
    enableSorting: false,
    enableResizing: false,
    enableHiding: false,
    meta: {
      isSeparator: true,
    },
  });
};

export const WIDTHS = {
  /** Базовая ширина колонки 80 */
  SM: 80,
  /** Базовая ширина колонки 80 */
  MD: 80,
  /** Базовая ширина колонки 100 */
  LG: 100,
  /** Базовая ширина колонки 120 */
  XL: 120,
  /** Базовая ширина колонки 172 */
  XL2: 172,
  /** Базовая ширина колонки 228 */
  XL4: 228,
};

const calcColors = {
  good: 'var(--color-cell-positive)',
  bad: 'var(--color-cell-negative)',
  warning: '#fff2cc',
};

export function getCalcBg(color: 'good' | 'bad' | 'warning') {
  return { background: calcColors[color] };
}

export function createUnitBackgroundScale(breakpoints: number[]) {
  return (value: number) => ({ background: COLOR_SCALES.unit(breakpoints)(value) });
}

export function createUnitCrBackgroundScale(breakpoints: number[]) {
  return (value: number) => ({ background: COLOR_SCALES.cr(breakpoints)(value) });
}
