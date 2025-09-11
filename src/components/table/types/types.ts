import React from "react";

export type Row = Record<string, string | number | null>;
export type SortDirection = 'asc' | 'desc' | null;

export interface LocalChange {
    id: string;
    [key: string]: string | number | boolean | null;
}

export interface ReusableTableProps {
    data: Row[];
    columns: string[];
    currentPage: number;
    setCurrentPage: (page: (prev: number) => number) => void;
    selectedProduct?: string;
    dateRange?: { from: string; to: string };
    toggleColumns?: {
        column: string;
        hideColumns?: string[];
    }[];
    onCellEdit?: (rowIndex: number, column: string, value: number | string) => void;
    onCellDateChange?: (rowIdx: number, col: string, value: string) => void;
    editMode?: boolean;
    selectedItems?: Row[];
    setSelectedItems?: (items: Row[]) => void;
    setHiddenColumns?: (columns: Set<string> | ((prev: Set<string>) => Set<string>)) => void;
    isTableLoading?: boolean;
    hasNetworkError?: boolean;
    hasRateLimitError?: boolean;
    onRetry?: () => void;
    getConditionalCellColor?: (col: string, row: Row, data?: Row[]) => string;
    canEditCell?: (col: string, row: Row) => boolean;
    onLocalChangesChange?: (changes: LocalChange[]) => void;
    onCancelEdit?: () => void;
    editableColumns?: string[];
    allowedFieldsForEdit?: string[];
    hiddenColumns?: Set<string>;
    russianColumnsNames?: Record<string, string>;
    russianColumnsDescriptions?: Record<string, string>;
    columnColors?: Record<string, string>;
    summableColumns?: string[];
    totalCount?: number;
    totalPages?: number;
    total?: boolean;
    columnGroups?: Array<{
        type: 'group' | 'single';
        title?: string;
        columns: string[];
        color?: string;
        span: number;
    }>;
    isBlockBoundary?: (columnKey: string) => boolean;
}

export interface TableControlPanelProps {
    pageName: string;
    buttons: React.ReactNode;
    filters?: React.ReactNode;
    selectedCabinetSid: string | number;
    setSelectedCabinetSid: (sid: string | number) => void;
    tableDataLength?: number;
    columns?: string[];
    hiddenColumns?: Set<string>;
    handleColumnToggle?: (column: string) => void;
    workspaceError?: string | null;
    russianColumnsNames?: Record<string, string>;
    itemsPerPage?: number;
    setItemsPerPage?: (itemsPerPage: number) => void;
    productImage?: string;
    productName?: string;
}

export interface TableHeaderProps {
    columns: string[];
    visibleColumns: string[];
    editMode: boolean;
    isAllSelected: boolean;
    isPartiallySelected: boolean;
    onSelectAll: (checked: boolean) => void;
    onSort: (col: string) => void;
    sortConfig: { key: string; direction: "asc" | "desc" | null };
    selectedColumns: Set<string>;
    isSelected: (rowIdx: number, colIdx: number) => boolean;
    getColumnColor: (col: string) => string;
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
    toggleColumns: { column: string; hideColumns?: string[] }[];
    hiddenColumns: Set<string>;
    toggleColumnVisibility: (column: string, hideColumns?: string[]) => void;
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
        columns: string[];
        color?: string;
        span: number;
    }>;
    isBlockBoundary?: (columnKey: string) => boolean;
}

export interface TableBodyProps {
    currentData: Row[];
    startIndex: number;
    editMode: boolean;
    selectedItems: Row[];
    handleSelectRow: (row: Row, checked: boolean) => void;
    isSelected: (rowIdx: number, colIdx: number) => boolean;
    handleRowNumberMouseDown: (rowIdx: number, e: React.MouseEvent) => void;
    handleRowNumberMouseEnter: (rowIdx: number) => void;
    handleRowNumberClick: (rowIdx: number, e: React.MouseEvent) => void;
    isDragging: boolean;
    setIsDragging: (drag: boolean) => void;
    setSelectionStart: (point: { row: number; col: number }) => void;
    setSelectionEnd: (point: { row: number; col: number }) => void;
    handleCellClick: (rowIdx: number, colIdx: number, e: React.MouseEvent) => void;
    visibleColumns: string[];
    getColumnBackgroundColor: (col: string) => string;
    getConditionalCellColor?: (col: string, row: Row, data?: Row[]) => string;
    canEditCell?: (col: string, row: Row) => boolean;
    editingCell: { row: number; col: number } | null;
    editValue: string;
    validationError?: string | null;
    openSelect: { row: number; col: number } | null;
    selectValue: string;
    handleSelectChange: (value: string) => void;
    getSelectOptions: (col: string) => string[];
    isSelectColumn: (col: string) => boolean;
    isIsoDate: (val: unknown) => boolean;
    handleAddRow: () => void;
    onCellDateChange?: (rowIdx: number, col: string, value: string) => void;
    onLocalCellEdit?: (rowIdx: number, column: string, value: string | number | boolean) => void;
    editableColumns?: string[];
    dateLittleEndianFormat?: string[];
    handleAddRowAfter: (rowIdx: number) => void;
    lastAddedRowIdx?: number | null;
    handleCancelAddRow?: () => void;
    isBlockBoundary?: (columnKey: string) => boolean;
    selectedCell?: { row: number; col: number } | null;
}