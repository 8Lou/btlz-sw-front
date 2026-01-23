import { TanstackTable } from '@/shared/ui/table';
import { TableBodyRowWrapperProps } from '@/shared/ui/table/TableBodyRow';
import { Table } from '@tanstack/react-table';
import { useRef, useState } from 'react';
import { mergeRefs } from 'react-merge-refs';
import { UnitRow } from '../model';
import ExpenseAccountingPopover from './ExpenseAccountingPopover/ExpenseAccountingPopover';

const config = {
  enableLeftShadow: true,
  headerHeight: 60,
};

function RowWrapper({ row, children, rowProps }: TableBodyRowWrapperProps<UnitRow>) {
  const [getReferenceProps, setGetReferenceProps] = useState<Record<string, unknown>>({});
  const ref = useRef<HTMLTableRowElement>(null);

  return (
    <tr {...rowProps} {...getReferenceProps} ref={mergeRefs([rowProps.ref, ref])}>
      {children}
      <ExpenseAccountingPopover
        index={row.index}
        reference={ref}
        nmId={row.original.nmId}
        productOptions={[]}
        onReferenceProps={setGetReferenceProps}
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
