import clsx from 'clsx';
import { TanstackTable } from '@/shared/ui/table';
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

const config = {
  enableLeftShadow: true,
  headerHeight: 90,
  headerGridRows: 'auto',
  tableClassName: 'border-b border-t border-gray-600',
  enableVirtualization: false,
  enableColumnVirtualization: false,
  enableSectionBarRowSpan: true,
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
