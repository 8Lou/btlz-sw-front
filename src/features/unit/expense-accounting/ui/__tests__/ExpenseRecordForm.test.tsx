import { render, screen } from '@testing-library/react';
import { format } from 'date-fns';
import type { ExpenseRecord } from '../../model/types';
import ExpenseRecordForm from '../ExpenseRecordForm';

const mockRecord: ExpenseRecord = {
  entryDate: new Date('2024-01-15'),
  items: [{ barcode: '1234567890', sebesRub: 100, markirovkaRub: 20, additionalCosts: 5 }],
  isSaved: false,
};

describe('ExpenseRecordForm', () => {
  it('renders record with date and expense inputs', () => {
    render(<ExpenseRecordForm record={mockRecord} />);

    const formattedDate = format(mockRecord.entryDate, 'dd.MM.yyyy');

    expect(screen.getByText(formattedDate)).toBeInTheDocument();

    // Проверяем что инпуты рендерятся
    const inputs = screen.getAllByRole('textbox');

    expect(inputs).toHaveLength(3); // sebesRub, markirovkaRub, additionalCosts
  });

  it('shows save button when not saved', () => {
    render(<ExpenseRecordForm record={mockRecord} />);

    expect(screen.getByTestId('expense-record-form-save-btn')).toBeInTheDocument();
    expect(screen.getByTestId('expense-record-form-cancel-btn')).toBeInTheDocument();
  });

  it('shows delete button when saved', () => {
    const savedRecord = { ...mockRecord, isSaved: true };

    render(<ExpenseRecordForm record={savedRecord} />);

    expect(screen.getByTestId('expense-record-form-delete-btn')).toBeInTheDocument();
  });

  it('disables save button when there are errors', () => {
    render(<ExpenseRecordForm record={mockRecord} errors={['Some error']} />);

    expect(screen.getByTestId('expense-record-form-save-btn')).toBeDisabled();
  });

  it('shows error messages', () => {
    const errors = ['Error 1', 'Error 2'];

    render(<ExpenseRecordForm record={mockRecord} errors={errors} />);

    errors.forEach((error, index) => {
      expect(screen.getByTestId(`expense-record-error-${index}`)).toBeInTheDocument();
    });
  });
});
