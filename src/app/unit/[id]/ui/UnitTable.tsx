import { TanstackTable } from '@/shared/ui/table';
import { Table } from '@tanstack/react-table';
import { UnitRow } from '../model';

const config = {
  enableLeftShadow: true,
  headerHeight: 60,
};

export default function UnitTable({
  table,
  className,
}: {
  table: Table<UnitRow>;
  className?: string;
}) {
  return <TanstackTable config={config} table={table} className={className} />;
}
