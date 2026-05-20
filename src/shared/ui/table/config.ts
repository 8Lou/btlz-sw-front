import type { ReactNode } from 'react';

/** Высота строки tbody по умолчанию (px), если в `TableConfig.rowHeight` не задано */
export const DEFAULT_TABLE_ROW_HEIGHT_PX = 59;

/** Fallback высоты липкой шапки (px), совпадает с дефолтом `headerHeight` в TanstackTable */
export const DEFAULT_TABLE_HEADER_HEIGHT_PX = 80;

/** Нижняя граница ячеек последней центральной строки при включённом `lastDataRowBorder` */
export const TABLE_LAST_DATA_ROW_BORDER_BOTTOM = '1px solid var(--color-gray-500)';

export interface TableConfig {
  estimateRowHeight?: number;
  rowHeight?: number;
  rowOverscan?: number;
  columnOverscan?: number;
  headerHeight?: number;
  enableVirtualization?: boolean;
  enableColumnVirtualization?: boolean;
  enableLeftShadow?: boolean;
  headerDropShadowPinnedColumnOnly?: boolean;
  enableStickyColumns?: boolean;
  /** Значение `grid-template-rows` для thead. Если задано число строк для placement 
   * берётся из подсчёта токенов (getConfiguredHeaderRowCount) */
  headerGridRows?: string;
  tableClassName?: string;
  enableSectionBarRowSpan?: boolean;
  firstHeaderRowBorder?: boolean;
  lastDataRowBorder?: boolean;
  hasMoreRowsBelow?: boolean;
  enableHeaderGroupSeparator?: boolean;
  /** Первая строка thead (например тулбар фильтров). Рендерится внутри thead, над строками заголовков колонок. */
  prependHeader?: ReactNode;
  /** Высота пустого пространства внизу таблицы в пикселях (только визуально, не участвует в модели данных). */
  trailingEmptySpacePx?: number;
}
