import type { TableConfig } from '@/shared/ui/table/config';
import { useMemo } from 'react';

const baseTableConfig: TableConfig = {
  enableLeftShadow: true,
  headerDropShadowPinnedColumnOnly: true,
  headerHeight: 80,
  estimateRowHeight: 60,
  enableVirtualization: true,
  enableColumnVirtualization: false,
  rowOverscan: 5,
  columnOverscan: 5,
  enableHeaderGroupSeparator: true,
  lastDataRowBorder: true,
  trailingEmptySpacePx: 1010,
};

export function useUnitTableConfig(hasMore: boolean): TableConfig {
  return useMemo(
    () => ({
      ...baseTableConfig,
      hasMoreRowsBelow: hasMore,
    }),
    [hasMore],
  );
}
