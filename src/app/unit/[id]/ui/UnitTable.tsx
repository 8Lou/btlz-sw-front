import { TanstackTable } from '@/shared/ui/table';
import { createEditableCellContext } from '@/shared/ui/table/cells/editable/createEditableCellContext';
import {
  createEditableCellStore,
  useCreateEditableCellStore,
} from '@/shared/ui/table/cells/editable/useCreateEditableCellStore';
import { TableConfig } from '@/shared/ui/table/config';
import { rowSelectionOverlayClassName } from '@/shared/ui/table/rowSelectionOverlay';
import { TableBodyRowWrapperProps } from '@/shared/ui/table/TableBodyRow';
import { Table } from '@tanstack/react-table';
import clsx from 'clsx';
import { useCallback, useRef } from 'react';
import { mergeRefs } from 'react-merge-refs';
import { UnitRow } from '../model';
import ExpenseAccountingPopover from './ExpenseAccountingPopover/ExpenseAccountingPopover';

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

  const getReferencePropsRef = useRef<
    ((userProps?: React.HTMLProps<Element>) => React.HTMLProps<Element>) | null
  >(null);
  const ref = useRef<HTMLTableRowElement>(null);

  const handleReferenceProps = useCallback(
    (getReferenceProps: (userProps?: React.HTMLProps<Element>) => React.HTMLProps<Element>) => {
      getReferencePropsRef.current = getReferenceProps;
    },
    [],
  );

  const referenceProps = getReferencePropsRef.current?.({}) ?? {};

  return (
    <tr
      className={clsx(isSelected && rowSelectionOverlayClassName(row.index), rowClassName)}
      {...restRowProps}
      {...referenceProps}
      ref={mergeRefs([rowProps.ref, ref])}
    >
      {children}
      <ExpenseAccountingPopover
        index={row.index}
        reference={ref}
        nmId={row.original.nmId}
        productOptions={row.original.barcodes || []}
        onReferenceProps={handleReferenceProps}
      />
    </tr>
  );
}

export default function UnitTable({
  table,
  className,
}: {
  table: Table<UnitRow>;
  className?: string;
}) {
  const editableCellStore = useCreateEditableCellStore<UnitRow, number | null>();
  return (
    <UnitEditingContext value={editableCellStore}>
      <TanstackTable config={config} table={table} className={className} slots={{ RowWrapper }} />
    </UnitEditingContext>
  );
}
