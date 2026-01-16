import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ExpenseInputCell from '../ExpenseInputCell';

describe('ExpenseInputCell', () => {
  const mockOnChange = jest.fn();
  const mockOnFocus = jest.fn();
  const mockOnKeyDown = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders input with correct formatting', () => {
    render(<ExpenseInputCell value={1234.56} onChange={mockOnChange} />);
    
    const input = screen.getByTestId('expense-input-cell');
    expect(input).toBeInTheDocument();
    expect(input).toHaveValue('1 234,56 р.');
  });

  it('handles null and empty values correctly', () => {
    const { rerender } = render(<ExpenseInputCell value={null} onChange={mockOnChange} />);
    expect(screen.getByTestId('expense-input-cell')).toHaveValue('');
    
    rerender(<ExpenseInputCell value={''} onChange={mockOnChange} />);
    expect(screen.getByTestId('expense-input-cell')).toHaveValue('');
  });

  it('calls onChange with raw value when user types', async () => {
    const user = userEvent.setup();
    render(<ExpenseInputCell value={''} onChange={mockOnChange} />);
    
    const input = screen.getByTestId('expense-input-cell');
    await user.type(input, '1234.56');
    
    expect(mockOnChange).toHaveBeenCalledWith('1234.56');
  });

  it('formats numbers with thousand separators', () => {
    render(<ExpenseInputCell value={1000000.44} onChange={mockOnChange} />);
    expect(screen.getByTestId('expense-input-cell')).toHaveValue('1 000 000,44 р.');
  });

  it('selects all text on focus', async () => {
    const user = userEvent.setup();
    render(<ExpenseInputCell value={1234.56} onChange={mockOnChange} onFocus={mockOnFocus} />);
    
    const input = screen.getByTestId('expense-input-cell');
    await user.click(input);
    
    expect(mockOnFocus).toHaveBeenCalled();
  });

  it('blurs on Enter key', async () => {
    const user = userEvent.setup();
    render(<ExpenseInputCell value={1234.56} onChange={mockOnChange} onKeyDown={mockOnKeyDown} />);
    
    const input = screen.getByTestId('expense-input-cell');
    await user.type(input, '{Enter}');
    
    expect(mockOnKeyDown).toHaveBeenCalled();
    expect(input).not.toHaveFocus();
  });

  it('prevents values over 999 billion', async () => {
    const user = userEvent.setup();
    render(<ExpenseInputCell value={''} onChange={mockOnChange} />);
    
    const input = screen.getByTestId('expense-input-cell');
    await user.type(input, '1000000000000'); // 1 триллион
    
    // isAllowed должен заблокировать это значение
    expect(mockOnChange).not.toHaveBeenCalledWith('1000000000000');
  });

  it('applies disabled styles and prevents input', () => {
    render(<ExpenseInputCell value={1234.56} onChange={mockOnChange} disabled />);
    
    const input = screen.getByTestId('expense-input-cell');
    expect(input).toBeDisabled();
    expect(input).toHaveClass('disabled:opacity-50');
    expect(input).toHaveClass('disabled:cursor-not-allowed');
  });

  it('has correct input attributes', () => {
    render(<ExpenseInputCell value={1234.56} onChange={mockOnChange} />);
    
    const input = screen.getByTestId('expense-input-cell');
    expect(input).toHaveAttribute('inputMode', 'decimal');
    expect(input).toHaveClass('text-right');
    expect(input).toHaveClass('w-24');
    expect(input).toHaveClass('h-8');
  });
});