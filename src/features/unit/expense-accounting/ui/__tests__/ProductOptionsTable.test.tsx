import { render, screen } from '@testing-library/react';
import ProductOptionsTable from '../ProductOptionsTable';
import type { ProductOption } from '@/features/unit/expense-accounting/model/types';

const mockOptions: ProductOption[] = [
  { barcode: '1234567890123', techSize: '42' },
  { barcode: '9876543210987', techSize: '44' },
];

describe('ProductOptionsTable', () => {
  it('renders table with headers and all options', () => {
    render(<ProductOptionsTable options={mockOptions} />);

    mockOptions.forEach((option) => {
      expect(screen.getByText(option.barcode)).toBeInTheDocument();
      expect(screen.getByText(option.techSize)).toBeInTheDocument();
    });
  });
});
