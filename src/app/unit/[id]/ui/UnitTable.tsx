import { TanstackTable } from '@/shared/ui/table';
import { TableBodyRowWrapperProps } from '@/shared/ui/table/TableBodyRow';
import { Table } from '@tanstack/react-table';
import { useCallback, useEffect, useRef } from 'react';
import { mergeRefs } from 'react-merge-refs';
import { UnitRow } from '../model';
import ExpenseAccountingPopover from './ExpenseAccountingPopover/ExpenseAccountingPopover';

const config = {
  enableLeftShadow: true,
  headerHeight: 60,
};

function RowWrapper({ row, children, rowProps }: TableBodyRowWrapperProps<UnitRow>) {
  const getReferencePropsRef = useRef<
    ((userProps?: React.HTMLProps<Element>) => React.HTMLProps<Element>) | null
  >(null);
  const ref = useRef<HTMLTableRowElement>(null);

  const handleReferenceProps = useCallback((getReferenceProps: (userProps?: React.HTMLProps<Element>) => React.HTMLProps<Element>) => {
    getReferencePropsRef.current = getReferenceProps;
  }, []);

  useEffect(() => {
    if (getReferencePropsRef.current) {
      Object.assign(rowProps, getReferencePropsRef.current({}));
    }
  }, [rowProps]);

  return (
    <tr
      {...rowProps}
      {...(getReferencePropsRef.current ? getReferencePropsRef.current({}) : {})}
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
  return (
    <TanstackTable config={config} table={table} className={className} slots={{ RowWrapper }} />
  );
}
