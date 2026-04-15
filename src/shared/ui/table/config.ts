import type { ReactNode } from 'react';

export interface TableConfig {
  estimateRowHeight?: number;
  rowHeight?: number;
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
  /** Первая строка thead (например тулбар фильтров). Рендерится внутри thead, над строками заголовков колонок. */
  prependHeader?: ReactNode;
  /** Высота пустого пространства внизу таблицы в пикселях (только визуально, не участвует в модели данных). */
  trailingEmptySpacePx?: number;
}
