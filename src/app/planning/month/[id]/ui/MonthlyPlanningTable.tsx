import clsx from 'clsx';
import { TanstackTable } from '@/shared/ui/table';
import type { TableConfig } from '@/shared/ui/table/config';
import { Table } from '@tanstack/react-table';
import { MonthlyPlanningRow } from '../model/MonthlyPlanningRow';
import {
  buildTSV,
  getCellElement,
  normalizeRangeForCopy,
  useCellSelectionStore,
  CellSelectionStoreBridge,
} from '@/app/planning/month/[id]/store/cellSelectionStore';
import { useCellKeyboardNavigation } from '@/shared/hooks/useCellKeyboardNavigation';
import { SelectableTableCell } from './SelectableTableCell';

const config: TableConfig = {
  enableLeftShadow: true,
  headerDropShadowPinnedColumnOnly: true,
  headerHeight: 90,
  headerGridRows: 'auto',
  enableVirtualization: false,
  enableColumnVirtualization: false,
  enableSectionBarRowSpan: true,
  lastDataRowBorder: true,
  trailingEmptySpacePx: 995,
};

export default function MonthlyPlanningTable({
  table,
  className,
}: {
  table: Table<MonthlyPlanningRow>;
  className?: string;
}) {
  useCellKeyboardNavigation({
    store: useCellSelectionStore,
    getCellElement,
    normalizeRangeForCopy,
    buildTSV,
  });

  return (
    <CellSelectionStoreBridge table={table}>
      <TanstackTable
        config={config}
        table={table}
        className={clsx(className, 'select-none')}
        slots={{ TableCell: SelectableTableCell }}
      />
    </CellSelectionStoreBridge>
  );
}
