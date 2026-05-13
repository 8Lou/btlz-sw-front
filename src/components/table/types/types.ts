import { ColumnName, Row } from '@/components/baseTable/types';
import React from 'react';

export type SortDirection = 'asc' | 'desc' | null;

export interface LocalChange {
  id: string;
  [key: string]: string | number | boolean | null;
}

export interface ReusableTableValidationConfig<TRow extends Row> {
  numericFields?: ColumnName<TRow>[];
  booleanFields?: ColumnName<TRow>[];
  selectFields?: ColumnName<TRow>[];
}

export interface ReusableTableFilters<TRow extends Row> {
  productFilter?: (row: TRow, selectedProduct: string) => boolean;
  dateFilter?: (row: TRow, dateRange: { from: string; to: string }) => boolean;
}

export interface CreateRowContext<TRow extends Row> {
  visibleColumns: ColumnName<TRow>[];
  sourceRow?: TRow;
}

export interface ReusableTableProps<TRow extends Row> {
  data: TRow[];
  columns: ColumnName<TRow>[];
  currentPage: number;
  setCurrentPage: (page: (prev: number) => number) => void;
  selectedProduct?: string;
  dateRange?: { from: string; to: string };
  toggleColumns?: {
    col: ColumnName<TRow>;
    hideColumns?: string[];
  }[];
  onCellEdit?: (rowIndex: number, col: ColumnName<TRow>, value: number | string) => void;
  onCellDateChange?: (rowIdx: number, col: ColumnName<TRow>, value: string) => void;
  editMode?: boolean;
  selectedItems?: TRow[];
  setSelectedItems?: (items: TRow[]) => void;
  setHiddenColumns?: (
    columns: Set<ColumnName<TRow>> | ((prev: Set<ColumnName<TRow>>) => Set<ColumnName<TRow>>),
  ) => void;
  isTableLoading?: boolean;
  hasNetworkError?: boolean;
  hasRateLimitError?: boolean;
  onRetry?: () => void;
  getConditionalCellColor?: (col: ColumnName<TRow>, row: TRow, data?: TRow[]) => string;
  canEditCell?: (col: ColumnName<TRow>, row: TRow) => boolean;
  onLocalChangesChange?: (changes: LocalChange[]) => void;
  onCancelEdit?: () => void;
  editableColumns?: string[];
  allowedFieldsForEdit?: string[];
  hiddenColumns?: Set<ColumnName<TRow>>;
  russianColumnsNames?: Record<string, string>;
  russianColumnsDescriptions?: Record<string, string>;
  columnColors?: Record<string, string>;
  summableColumns?: ColumnName<TRow>[];
  totalCount?: number;
  totalPages?: number;
  total?: boolean;
  validationConfig?: ReusableTableValidationConfig<TRow>;
  filters?: ReusableTableFilters<TRow>;
  createRow?: (context: CreateRowContext<TRow>) => TRow;
  columnGroups?: Array<{
    type: 'group' | 'single';
    title?: string;
    columns: ColumnName<TRow>[];
    color?: string;
    span: number;
  }>;
  isBlockBoundary?: (columnKey: string) => boolean;
}

export interface TableControlPanelProps<TRow extends Row> {
  pageName: string;
  buttons: React.ReactNode;
  filters?: React.ReactNode;
  selectedCabinetSid: string | number;
  setSelectedCabinetSid: (sid: string | number) => void;
  tableDataLength?: number;
  columns?: ColumnName<TRow>[];
  hiddenColumns?: Set<ColumnName<TRow>>;
  handleColumnToggle?: (col: ColumnName<TRow>) => void;
  workspaceError?: string | null;
  russianColumnsNames?: Record<string, string>;
  itemsPerPage?: number;
  setItemsPerPage?: (itemsPerPage: number) => void;
  productImage?: string;
  productName?: string;
}

export interface TableHeaderProps<TRow extends Row> {
  columns: ColumnName<TRow>[];
  visibleColumns: ColumnName<TRow>[];
  editMode: boolean;
  isAllSelected: boolean;
  isPartiallySelected: boolean;
  onSelectAll: (checked: boolean) => void;
  onSort: (col: ColumnName<TRow>) => void;
  sortConfig: { key: string; direction: 'asc' | 'desc' | null };
  selectedColumns: Set<ColumnName<TRow>>;
  isSelected: (rowIdx: number, colIdx: number) => boolean;
  getColumnColor: (col: ColumnName<TRow>) => string;
  hoveredCol: number | null;
  setHoveredCol: (idx: number | null) => void;
  handleColumnClick: (colIdx: number, e: React.MouseEvent) => void;
  handleColumnMouseDown: (colIdx: number, e: React.MouseEvent) => void;
  handleColumnMouseEnter: (colIdx: number) => void;
  handleRowNumberClick: (rowIdx: number, e: React.MouseEvent) => void;
  isDragging: boolean;
  setIsDragging: (drag: boolean) => void;
  setInitialSelection: (point: { row: number; col: number }) => void;
  setSelectionStart: (point: { row: number; col: number }) => void;
  setSelectionEnd: (point: { row: number; col: number }) => void;
  toggleColumns: { col: ColumnName<TRow>; hideColumns?: string[] }[];
  hiddenColumns: Set<ColumnName<TRow>>;
  toggleColumnVisibility: (col: ColumnName<TRow>, hideColumns?: ColumnName<TRow>[]) => void;
  totals: Record<string, number>;
  lastAddedRowIdx?: number | null;
  handleCancelAddRow?: () => void;
  russianColumnsDescriptions?: Record<string, string>;
  summableColumns?: string[];
  russianColumnsNames?: Record<string, string>;
  total?: boolean;
  columnGroups?: Array<{
    type: 'group' | 'single';
    title?: string;
    columns: ColumnName<TRow>[];
    color?: string;
    span: number;
  }>;
  isBlockBoundary?: (columnKey: string) => boolean;
}

export interface TableBodyProps<TRow> {
  currentData: TRow[];
  startIndex: number;
  editMode: boolean;
  selectedItems: TRow[];
  handleSelectRow: (row: TRow, checked: boolean) => void;
  isSelected: (rowIdx: number, colIdx: number) => boolean;
  handleRowNumberMouseDown: (rowIdx: number, e: React.MouseEvent) => void;
  handleRowNumberMouseEnter: (rowIdx: number) => void;
  handleRowNumberClick: (rowIdx: number, e: React.MouseEvent) => void;
  isDragging: boolean;
  setIsDragging: (drag: boolean) => void;
  setSelectionStart: (point: { row: number; col: number }) => void;
  setSelectionEnd: (point: { row: number; col: number }) => void;
  handleCellClick: (rowIdx: number, colIdx: number, e: React.MouseEvent) => void;
  visibleColumns: ColumnName<TRow>[];
  getColumnBackgroundColor: (col: ColumnName<TRow>) => string;
  getConditionalCellColor?: (col: ColumnName<TRow>, row: TRow, data?: TRow[]) => string;
  canEditCell?: (col: ColumnName<TRow>, row: TRow) => boolean;
  editingCell: { row: number; col: number } | null;
  editValue: string;
  validationError?: string | null;
  openSelect: { row: number; col: number } | null;
  selectValue: string;
  handleSelectChange: (value: string) => void;
  getSelectOptions: (col: ColumnName<TRow>) => string[];
  isSelectColumn: (col: ColumnName<TRow>) => boolean;
  isIsoDate: (val: unknown) => boolean;
  handleAddRow: () => void;
  onCellDateChange?: (rowIdx: number, col: ColumnName<TRow>, value: string) => void;
  onLocalCellEdit?: (
    rowIdx: number,
    col: ColumnName<TRow>,
    value: string | number | boolean,
  ) => void;
  editableColumns?: string[];
  dateLittleEndianFormat?: string[];
  handleAddRowAfter: (rowIdx: number) => void;
  lastAddedRowIdx?: number | null;
  handleCancelAddRow?: () => void;
  isBlockBoundary?: (columnKey: string) => boolean;
  selectedCell?: { row: number; col: number } | null;
}
