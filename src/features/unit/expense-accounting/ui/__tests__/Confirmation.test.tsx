// src/features/unit/expense-accounting/ui/__tests__/Confirmation.test.tsx
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Confirmation from '../Confirmation';

describe('Confirmation', () => {
  const mockOnConfirm = jest.fn();
  const mockOnCancel = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders trigger and opens popover on click', async () => {
    const user = userEvent.setup();

    render(
      <Confirmation onConfirm={mockOnConfirm}>
        <button>Delete</button>
      </Confirmation>,
    );

    const trigger = screen.getByTestId('confirmation-trigger');

    expect(trigger).toBeInTheDocument();

    await user.click(trigger);
    expect(screen.getByTestId('confirmation-dialog')).toBeInTheDocument();
    expect(screen.queryByTestId('confirmation-message')).not.toBeInTheDocument();
    expect(screen.getByTestId('confirmation-confirm-btn')).toBeInTheDocument();
    expect(screen.getByTestId('confirmation-cancel-btn')).toBeInTheDocument();
  });

  it('calls onConfirm and closes popover   when confirm button clicked', async () => {
    const user = userEvent.setup();

    render(
      <Confirmation onConfirm={mockOnConfirm}>
        <button>Delete</button>
      </Confirmation>,
    );

    await user.click(screen.getByTestId('confirmation-trigger'));
    await user.click(screen.getByTestId('confirmation-confirm-btn'));

    expect(mockOnConfirm).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId('confirmation-dialog')).not.toBeInTheDocument();
  });

  it('calls onCancel and closes popover when cancel button clicked', async () => {
    const user = userEvent.setup();

    render(
      <Confirmation onCancel={mockOnCancel} onConfirm={mockOnConfirm}>
        <button>Delete</button>
      </Confirmation>,
    );

    await user.click(screen.getByTestId('confirmation-trigger'));
    await user.click(screen.getByTestId('confirmation-cancel-btn'));

    expect(mockOnConfirm).toHaveBeenCalledTimes(0);
    expect(mockOnCancel).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId('confirmation-dialog')).not.toBeInTheDocument();
  });

  it('uses custom texts when provided', async () => {
    const user = userEvent.setup();

    render(
      <Confirmation
        title="Подтвердите удаление"
        message="Вы уверены, что хотите удалить запись?"
        confirmText="Удалить"
        cancelText="Не удалять"
      >
        <button>Удалить</button>
      </Confirmation>,
    );

    await user.click(screen.getByTestId('confirmation-trigger'));

    expect(screen.getByTestId('confirmation-title')).toHaveTextContent('Подтвердите удаление');
    expect(screen.getByTestId('confirmation-message')).toHaveTextContent(
      'Вы уверены, что хотите удалить запись?',
    );
    expect(screen.getByTestId('confirmation-confirm-btn')).toHaveTextContent('Удалить');
    expect(screen.getByTestId('confirmation-cancel-btn')).toHaveTextContent('Не удалять');
  });

  it('closes popover and calls onCancel when Escape is pressed', async () => {
    const user = userEvent.setup();

    render(
      <Confirmation onCancel={mockOnCancel} onConfirm={mockOnConfirm}>
        <button>Delete</button>
      </Confirmation>,
    );

    await user.click(screen.getByTestId('confirmation-trigger'));
    expect(screen.getByTestId('confirmation-dialog')).toBeInTheDocument();

    fireEvent.keyDown(document, { key: 'Escape', code: 'Escape' });

    expect(screen.queryByTestId('confirmation-dialog')).not.toBeInTheDocument();
    expect(mockOnCancel).toHaveBeenCalledTimes(1);
  });
});
