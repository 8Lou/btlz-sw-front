import { Header, HeaderGroup, RowData } from '@tanstack/react-table';
import { CSSProperties } from 'react';
import { GridItem } from './gridUtils';

// ─── Template strings ────────────────────────────────────────────────────────

export function getHeaderGridTemplateColumns<TRowData extends RowData>(
  leafHeaders: HeaderGroup<TRowData>['headers'],
): string {
  return leafHeaders.map((h) => `${h.getSize()}px`).join(' ');
}

export function getHeaderGridTemplateRows<TRowData extends RowData>(
  headerGroups: HeaderGroup<TRowData>[],
  override?: string,
): string {
  return override ?? `repeat(${headerGroups.length}, auto)`;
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
