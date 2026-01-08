import { Group } from '@/components/baseTable/components/groups';
import { Dispatch, SetStateAction } from 'react';
import { filterFields } from '@/app/unit/types';

export type JsonValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | JsonValue[]
  | { [key: string]: JsonValue };

export type Row = Record<string, JsonValue>;

export interface Column<TRow extends Row = Row> {
  title: string | null;
  id: string;
  customRender?: (row: TRow, options: { index: number }) => React.ReactNode;
  width: number;
  isSorted?: boolean;
  filterFn?: (rows: TRow[], filterValue: string | number) => TRow[];
  isActive?: boolean;
  customHeader?: React.ReactNode | string;
  customRenderValue?: (row: TRow) => string;
  tooltipText?: string;
  groupId?: string;
  groupColor?: string;
  description?: string;
  headCellBg?: string;
  cellBg?: string;
  fieldForSort?: string;
  customSortFn?: (...args: unknown[]) => unknown;
  isDelim?: boolean;
  headerCellWidth?: number;
  bgFormatingField?: string;
  isCalcColor?: (row: TRow) => void;
  textColor?: (row: TRow) => string | null | undefined;
  chapter?: string;
}

export interface BaseTableProps<TRow extends Row = Row> {
  columns: Column<TRow>[];
  revalidate: () => void;
  enrichPageData: (idx: number) => void;
  updateSort: (value: string) => void;
  curFilters: {
    nmId: string[];
    vendorCode: string;
    brand: string;
    subjectName: string;
    tags: string;
    gluing: string;
  };
  setCurFilters: Dispatch<
    SetStateAction<{
      nmId: string[];
      vendorCode: string;
      brand: string;
      subjectName: string;
      tags: string;
      gluing: string;
    }>
  >;
  currentColumns: string[];
  setCurrentColumns: Dispatch<SetStateAction<string[]>>;
  fixedColumns: Array<Column<TRow> | undefined>;
  scrollableColumns: Column<TRow>[];
  filterFields: filterFields;
  allWidth: number;
  groups: Group<TRow>[];
  pageData: TRow[];
  curSortValue: string;
  curSort: boolean;
  isLoadingData: boolean;
  pageSizeOptions?: number[];
  defaultPageSize?: number;
  totalData?: number;
  onOptimisticUpdate?: (rowIndex: number, field: string, value: string | number) => void;
  ref?: React.Ref<HTMLDivElement | null>;
}
