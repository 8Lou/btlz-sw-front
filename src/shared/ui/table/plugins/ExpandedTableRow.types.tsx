import { Row, RowData } from '@tanstack/react-table';
import { ReactNode } from 'react';

export interface ExpandedRowPluginProps<TRowData extends RowData> {
  renderExpandedRow?: (row: Row<TRowData>) => ReactNode;
  getIsRowExpanded?: (row: Row<TRowData>) => boolean;
  accordionHeight?: number;
}
