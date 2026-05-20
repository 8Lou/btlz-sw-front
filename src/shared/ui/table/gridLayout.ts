import { Header, HeaderGroup, RowData } from '@tanstack/react-table';
import { CSSProperties } from 'react';
import { GridItem } from './gridUtils';

// ─── Template strings ────────────────────────────────────────────────────────

export function getHeaderGridTemplateColumns<TRowData extends RowData>(
  leafHeaders: HeaderGroup<TRowData>['headers'],
): string {
  return leafHeaders.reduce((acc, h, index) => {
    const columnValue = h.column.columnDef.meta?.isFluid
      ? `minmax(${h.column.columnDef.minSize ?? 0}px, 1fr)`
      : `${h.getSize()}px`;

    return index === 0 ? columnValue : `${acc} ${columnValue}`;
  }, '');
}

export function getHeaderGridTemplateRows<TRowData extends RowData>(
  headerGroups: HeaderGroup<TRowData>[],
  override?: string,
): string {
  return override ?? `repeat(${headerGroups.length}, auto)`;
}

/** Число строк шапки для gridRowEnd / lastHeaderGridLine
 * Без headerGridRows - headerGroups.length(при collapse групп колонок нужен явный override, иначе сетка сожмётся) */
export function getConfiguredHeaderRowCount<TRowData extends RowData>(
  headerGroups: HeaderGroup<TRowData>[],
  headerGridRows?: string,
): number {
  if (headerGridRows) {
    return headerGridRows.trim().split(/\s+/).filter(Boolean).length;
  }

  return headerGroups.length;
}

// ─── Per-cell grid placement ─────────────────────────────────────────────────

export function getHeaderCellGridStyle<TRowData extends RowData>(
  gridItem: GridItem,
  header: Header<TRowData, unknown>,
): CSSProperties {
  return {
    gridColumn: `${gridItem.start + 1} / ${gridItem.start + gridItem.span + 1}`,
    gridRowStart: header.column.depth + 1,
    gridRowEnd: header.depth + 1,
  };
}
