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

export const formattingColors = [
  '#F4CCCC',
  '#FF88A5',
  '#FFB4C6',
  '#FFB4C6',
  '#FFF2CC',
  '#FFBFA7',
  '#FF956E',
  '#B1E6C2',
  '#B1E6C2',
  '#45ce8a',
  '#D9EAD3',
];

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
