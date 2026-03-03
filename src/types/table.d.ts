import '@tanstack/react-table';
import { CSSProperties } from 'react';
import type { MonthlyPlanningTotals } from '@/app/planning/month/[id]/model/MonthlyPlanningTotals';

declare module '@tanstack/react-table' {
  interface TableMeta<_TData extends RowData> {
    totals?: MonthlyPlanningTotals;
  }
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData extends RowData, TValue> {
    /** Текст заголовка колонки. Нужен, если header это шаблон. */
    headerText?: string;
    thClassName?: string;
    thStyles?: (() => CSSProperties) | CSSProperties;
    tdClassName?: string | ((data: TData) => string);
    tdStyles?: (data: TData) => CSSProperties;
    /** Подсказка для заголовка колонки. Если `tooltipText` равен `true`, то будет отображаться только индикатор подсказки - если необходима создать собственное оформление подсказки. */
    tooltipText?: string | boolean;
    isSeparator?: boolean;
    fieldName?: string;
    getExportValue?: (cell: Cell<TData, TValue>) => string;
    disableCellSelection?: boolean;
    blockId?: string;
    headerLabel?: string;
    /** Отображать ли иконку сортировки. Сортировка доступа даже если иконка скрыта. TODO: скорее всего, нужно будет отказаться от такого подхода */
    showSortIcon?: boolean;
  }
}
