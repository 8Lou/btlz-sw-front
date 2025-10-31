export interface Column {
  title: string | null; // заголовок группы, если есть группировка
  id: string;
  customRender?: (row: Row) => React.ReactNode;
  width: number;
  isSorted?: boolean;
  filterFn?: (rows: Row[], filterValue: string | number) => Row[];
  isActive?: boolean; // колонка видима или нет
  customHeader?: React.ReactNode;
  tooltipText?: string;
  groupId?: string; // для группировки колонок с одним заголовком
  groupColor?: string; // для группировки колонок с одним заголовком
  description?: string;
  headCellBg?: string;
  cellBg?: string;
  fieldForSort?: string;
  customSortFn?: (...args: unknown[]) => unknown;
  isDelim?: boolean;
  headerCellWidth?: number;
}

export type Row = Record<string, string | number | null>;

export interface BaseTableProps {
  columns: Column[];
  data: Row[];
  pageSizeOptions?: number[];
  defaultPageSize?: number;
  revalidate?: () => void;
}
