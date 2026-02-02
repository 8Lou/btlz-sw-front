import { render, screen } from '@testing-library/react';
import { Row } from '@tanstack/react-table';
import ProductCell from '../ProductCell';
import type { MonthlyPlanningRow } from '../../../model/MonthlyPlanningRow';
import { TableDataProvider } from '../../../context/TableDataContext';
import { createMockRow } from './monthlyPlanningRowFixtures';

function renderWithProvider(row: Row<MonthlyPlanningRow>) {
  const updateRowData = jest.fn();
  const setFilters = jest.fn();
  return render(
    <TableDataProvider
      updateRowData={updateRowData}
      allProducts={[]}
      setFilters={setFilters}
      filters={{}}
    >
      <ProductCell row={row} />
    </TableDataProvider>,
  );
}

describe('ProductCell', () => {
  it('renders product title and nm_id', () => {
    const row = createMockRow({ product_title: 'My Product', nm_id: 999 });
    renderWithProvider(row);
    expect(screen.getByText('My Product')).toBeInTheDocument();
    expect(screen.getByText('999')).toBeInTheDocument();
  });

  it('renders without image when product_image_url is empty', () => {
    const row = createMockRow({ product_image_url: undefined });
    renderWithProvider(row);
    expect(screen.getByText('Test Product')).toBeInTheDocument();
    expect(screen.getByText('12345')).toBeInTheDocument();
    expect(document.querySelector('img')).not.toBeInTheDocument();
  });

  it('renders image when product_image_url is provided', () => {
    const row = createMockRow({
      product_image_url: 'https://example.com/image.jpg',
    });
    renderWithProvider(row);
    expect(screen.getByText('Test Product')).toBeInTheDocument();
    const img = document.querySelector('img');
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute('src', expect.stringContaining('example.com'));
  });
});
