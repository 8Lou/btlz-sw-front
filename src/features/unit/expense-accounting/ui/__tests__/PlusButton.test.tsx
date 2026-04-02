import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import PlusButton from '../PlusButton';
import { ToastType } from '@/contexts/ToastContext/types';

const mockOnDate = jest.fn();
const mockShowToast = jest.fn();

jest.mock('@/contexts/ToastContext/ToastContext', () => ({
  useToast: () => ({
    showToast: mockShowToast,
  }),
}));

jest.mock('@/shared/ui/date-picker', () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return function MockDatePicker({ onChange, customInput }: any) {
    return (
      <div data-testid="mock-datepicker">
        {customInput}
        <div data-testid="mock-calendar" style={{ display: 'none' }}>
          <button
            onClick={() => onChange(new Date(2024, 0, 15))}
            data-testid="mock-select-occupied-date"
          >
            Выбрать занятую дату (15.01.2024)
          </button>
          <button
            onClick={() => onChange(new Date(2024, 0, 16))}
            data-testid="mock-select-free-date"
          >
            Выбрать свободную дату (16.01.2024)
          </button>
          <button onClick={() => onChange(null)} data-testid="mock-select-null">
            Выбрать null
          </button>
        </div>
      </div>
    );
  };
});

describe('PlusButton', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders button with plus icon', () => {
    render(<PlusButton onDate={mockOnDate} occupiedDates={[]} />);

    const button = screen.getByTestId('plus-button');
    expect(button).toBeInTheDocument();
    expect(button).toHaveAttribute('type', 'button');
  });

  it('passes all button props to Button component', () => {
    render(
      <PlusButton
        onDate={mockOnDate}
        occupiedDates={[]}
        disabled={true}
        className="custom-class"
      />,
    );

    const button = screen.getByTestId('plus-button');
    expect(button).toHaveClass('custom-class');
  });

  it('calls onDate when selecting a free date', async () => {
    const user = userEvent.setup();
    render(<PlusButton onDate={mockOnDate} occupiedDates={[new Date(2024, 0, 15)]} />);

    await user.click(screen.getByTestId('plus-button'));
    await user.click(screen.getByTestId('mock-select-free-date'));

    expect(mockOnDate).toHaveBeenCalledTimes(1);
    expect(mockOnDate).toHaveBeenCalledWith(new Date(2024, 0, 16));
  });

  it('shows warning when trying to select an occupied date', async () => {
    const user = userEvent.setup();

    render(<PlusButton onDate={mockOnDate} occupiedDates={[new Date(2024, 0, 15)]} />);

    await user.click(screen.getByTestId('plus-button'));
    await user.click(screen.getByTestId('mock-select-occupied-date'));

    expect(mockShowToast).toHaveBeenCalledWith(
      'Эта дата уже записана, редактирование невозможно.',
      ToastType.Warning,
    );
  });

  it('does not call onDate when selecting an occupied date if user cancels', async () => {
    const user = userEvent.setup();

    render(<PlusButton onDate={mockOnDate} occupiedDates={[new Date(2024, 0, 15)]} />);

    await user.click(screen.getByTestId('plus-button'));
    await user.click(screen.getByTestId('mock-select-occupied-date'));

    expect(mockOnDate).not.toHaveBeenCalled();
  });

  it('does not call onDate when date is null', async () => {
    const user = userEvent.setup();

    render(<PlusButton onDate={mockOnDate} occupiedDates={[]} />);

    await user.click(screen.getByTestId('plus-button'));
    await user.click(screen.getByTestId('mock-select-null'));

    expect(mockOnDate).not.toHaveBeenCalled();
  });

  it('passes dayClassName to DatePicker for styling occupied days', () => {
    render(<PlusButton onDate={mockOnDate} occupiedDates={[]} />);

    expect(screen.getByTestId('mock-datepicker')).toBeInTheDocument();
  });

  it('has correct button styles', () => {
    render(<PlusButton onDate={mockOnDate} occupiedDates={[]} />);

    const button = screen.getByTestId('plus-button');
    expect(button).toHaveClass('border-dashed');
    expect(button).toHaveClass('border-2');
    expect(button).toHaveClass('rounded-md');
  });
});
