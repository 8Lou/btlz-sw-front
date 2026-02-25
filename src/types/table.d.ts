import '@tanstack/react-table';
import { CSSProperties } from 'react';

declare module '@tanstack/react-table' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData extends RowData, TValue> {
    thClassName?: string;
    thStyles?: (() => CSSProperties) | CSSProperties;
    tdClassName?: string | ((data: TData) => string);
    tdStyles?: (data: TData) => CSSProperties;
    tooltipText?: string;
    isSeparator?: boolean;
    fieldName?: string;
    getExportValue?: (cell: Cell<TData, TValue>) => string;
    disableCellSelection?: boolean;
  }
}
