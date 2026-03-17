import { TanstackTable } from '@/shared/ui/table';
import { createEditableCellContext } from '@/shared/ui/table/cells/editable/createEditableCellContext';
import {
  createEditableCellStore,
  useCreateEditableCellStore,
} from '@/shared/ui/table/cells/editable/useCreateEditableCellStore';
import { TableConfig } from '@/shared/ui/table/config';
import { rowSelectionOverlayClassName } from '@/shared/ui/table/rowSelectionOverlay';
import { TableBodyRowWrapperProps } from '@/shared/ui/table/TableBodyRow';
import { Row, Table } from '@tanstack/react-table';
import clsx from 'clsx';
import { UnitRow } from '@/app/unit/[id]/model';
import useExpenseAccountingStore from '@/app/unit/[id]/model/useExpenseAccountingStore';
import ExpenseAccountingRow from '@/app/unit/[id]/ui/ExpenseAccountingRow';

const config: TableConfig = {
  enableLeftShadow: true,
  headerHeight: 80,
  estimateRowHeight: 60,
  enableVirtualization: true,
  enableColumnVirtualization: false,
  rowOverscan: 5,
  columnOverscan: 5,
  enableHeaderGroupSeparator: true,
};

const defaultStore = createEditableCellStore<UnitRow, number | null>();
export const UnitEditingContext = createEditableCellContext<UnitRow, number | null>(defaultStore);

function RowWrapper({ row, children, rowProps, isSelected }: TableBodyRowWrapperProps<UnitRow>) {
  const { className: rowClassName, ...restRowProps } = rowProps;
  return (
    <tr
      className={clsx(isSelected && rowSelectionOverlayClassName(row.index), rowClassName)}
      {...restRowProps}
    >
      {children}
    </tr>
  );
}

function renderExpandedRow(row: Row<UnitRow>) {
  return <ExpenseAccountingRow row={row} />;
}

export default function UnitTable({
  table,
  className,
}: {
  table: Table<UnitRow>;
  className?: string;
}) {
  const editableCellStore = useCreateEditableCellStore<UnitRow, number | null>();
  const { activeNmId } = useExpenseAccountingStore();

  return (
    <UnitEditingContext value={editableCellStore}>
      <TanstackTable
        config={config}
        table={table}
        className={className}
        slots={{ RowWrapper }}
        renderExpandedRow={renderExpandedRow}
        getIsRowExpanded={(row) => row.original.nmId === activeNmId}
        accordionHeight={328}
      />
    </UnitEditingContext>
  );
}
