import clsx from 'clsx';
import { TanstackTable } from '@/shared/ui/table';
import { Table } from '@tanstack/react-table';
import { MonthlyPlanningRow } from '../model/MonthlyPlanningRow';
import { CellSelectionStoreBridge } from '../store/cellSelectionStore';
import { SelectableTableCell } from './SelectableTableCell';

const config = {
  enableLeftShadow: true,
  headerHeight: 90,
  headerGridRows: 'auto',
  tableClassName: 'border-b border-[#78829D]',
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
