import { Group } from '@/components/baseTable/components/groups';
import { Dispatch, SetStateAction } from 'react';
import { filterFields } from '@/app/unit/types';

export interface Column {
  title: string | null; // заголовок группы, если есть группировка
  id: string;
  customRender?: (row: Row) => React.ReactNode;
  width: number;
  isSorted?: boolean;
  filterFn?: (rows: Row[], filterValue: string | number) => Row[];
  isActive?: boolean;
  customHeader?: React.ReactNode | string;
  customRenderValue?: (row: Row) => string;
  tooltipText?: string;
  groupId?: string; // для группировки колонок с одним заголовком
  groupColor?: string;
  description?: string;
  headCellBg?: string;
  cellBg?: string;
  fieldForSort?: string;
  customSortFn?: (...args: unknown[]) => unknown;
  isDelim?: boolean;
  headerCellWidth?: number;
  bgFormatingField?: string;
  isCalcColor?: (row: Row) => void;
  textColor?: (row: Row) => string | null | undefined;
  chapter?: string;
}

export type Row = Record<string, string | number | null>;

export interface BaseTableProps {
  columns: Column[];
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
  fixedColumns: Array<Column | undefined>;
  scrollableColumns: Column[];
  filterFields: filterFields;
  allWidth: number;
  groups: Group[];
  pageData: Row[];
  curSortValue: string;
  curSort: boolean;
  isLoadingData: boolean;
  pageSizeOptions?: number[];
  defaultPageSize?: number;
  totalData?: number;
  onOptimisticUpdate?: (rowIndex: number, field: string, value: string | number) => void;
}
