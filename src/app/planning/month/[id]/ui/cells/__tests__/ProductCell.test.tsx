import { render, screen } from '@testing-library/react';
import { Row, Table } from '@tanstack/react-table';
import ProductCell from '../ProductCell';
import type { MonthlyPlanningRow } from '../../../model/MonthlyPlanningRow';
import { TableDataProvider } from '../../../context/TableDataContext';
import { createMockRow } from './monthlyPlanningRowFixtures';

function renderWithProvider(row: Row<MonthlyPlanningRow>) {
  const updateRowData = jest.fn();
  const setFilters = jest.fn();
  const enqueuePlanningMutation = (fn: () => Promise<void>) => fn();
  const table = {} as Table<MonthlyPlanningRow>;

  return render(
    <TableDataProvider
      updateRowData={updateRowData}
      enqueuePlanningMutation={enqueuePlanningMutation}
      allProducts={[]}
      setFilters={setFilters}
      filters={{}}
    >
      <ProductCell row={row} table={table} />
    </TableDataProvider>,
  );
}

describe('ProductCell', () => {
  it('renders product title and nmId', () => {
    const row = createMockRow({ productTitle: 'My Product', nmId: 999 });

    renderWithProvider(row);
    expect(screen.getByText('My Product')).toBeInTheDocument();
    expect(screen.getByText(/999/)).toBeInTheDocument();
  });

  it('renders without image when productImageUrl is empty', () => {
    const row = createMockRow({ productImageUrl: undefined });

    renderWithProvider(row);
    expect(screen.getByText('Test Product')).toBeInTheDocument();
    expect(screen.getByText(/12345/)).toBeInTheDocument();
    expect(document.querySelector('img')).not.toBeInTheDocument();
  });

  it('renders image when productImageUrl is provided', () => {
    const row = createMockRow({
      productImageUrl: 'https://example.com/image.jpg',
    });

    renderWithProvider(row);
    expect(screen.getByText('Test Product')).toBeInTheDocument();
    const img = document.querySelector('img');

    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute('src', expect.stringContaining('example.com'));
  });
});
