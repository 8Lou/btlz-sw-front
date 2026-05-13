import { render, screen } from '@testing-library/react';
import { createColumnHelper, getCoreRowModel, useReactTable } from '@tanstack/react-table';
import MonthlyPlanningTable from '../MonthlyPlanningTable';
import { TableDataProvider } from '../../context/TableDataContext';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';

jest.mock('@/contexts/ToastContext/ToastContext', () => ({
  useToast: () => ({
    showToast: jest.fn(),
  }),
}));

const columnHelper = createColumnHelper<MonthlyPlanningRow>();

const TableWrapper = () => {
  const columns = [
    columnHelper.accessor('nm_id', {
      id: 'nm_id',
      header: 'nm_id',
    }),
  ];
  const table = useReactTable({
    data: [] as MonthlyPlanningRow[],
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <TableDataProvider
      updateRowData={() => {}}
      enqueuePlanningMutation={async (fn) => {
        await fn();
      }}
    >
      <MonthlyPlanningTable table={table} />
    </TableDataProvider>
  );
}

describe('MonthlyPlanningTable', () => {
  it('renders table with grid role', () => {
    render(<TableWrapper />);
    expect(screen.getByRole('grid')).toBeInTheDocument();
  });
});
