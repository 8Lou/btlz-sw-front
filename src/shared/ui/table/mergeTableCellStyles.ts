import type { CSSProperties } from 'react';
import { TABLE_LAST_DATA_ROW_BORDER_BOTTOM } from './config';

export type MergeTableCellProps = {
  pinningStyle: CSSProperties;
  applyLastDataRowBorder: boolean;
  isSectionBar: boolean;
  isFluid: boolean;
  gridPlacement?: CSSProperties;
  tdStyle?: CSSProperties;
};

export function mergeTableCellStyles({
  pinningStyle,
  tdStyle,
  gridPlacement,
  applyLastDataRowBorder,
  isSectionBar,
  isFluid,
}: MergeTableCellProps): CSSProperties {
  const mergedStyle: CSSProperties = {
    ...pinningStyle,
    ...tdStyle,
    ...gridPlacement,
  };

  if (applyLastDataRowBorder && !isSectionBar) {
    mergedStyle.borderBottom = TABLE_LAST_DATA_ROW_BORDER_BOTTOM;
  }

  if (isFluid) {
    mergedStyle.flex = '1 1 0%';
    mergedStyle.minWidth = 0;
    mergedStyle.width = undefined;
  }

  return mergedStyle;
}
