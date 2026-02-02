import { TanstackTable } from '@/shared/ui/table';
import { Table } from '@tanstack/react-table';
import { MonthlyPlanningRow } from '../model/MonthlyPlanningRow';

const config = {
  enableLeftShadow: true,
  headerHeight: 90,
  headerGridRows: 'auto',
  tableClassName: 'border-b border-[#78829D]',
};

export default function MonthlyPlanningTable({
  table,
  className,
}: {
  table: Table<MonthlyPlanningRow>;
  className?: string;
}) {
  return <TanstackTable config={config} table={table} className={className} />;
}