export interface TableConfig {
  estimateRowHeight?: number;
  rowOverscan?: number;
  columnOverscan?: number;
  headerHeight?: number;
  enableVirtualization?: boolean;
  enableColumnVirtualization?: boolean;
  enableLeftShadow?: boolean;
  enableStickyColumns?: boolean;
  headerGridRows?: string;
  tableClassName?: string;
  enableSectionBarRowSpan?: boolean;
  enableHeaderGroupSeparator?: boolean;
}
