import { render, screen, fireEvent } from '@testing-library/react';

import ExpenseAccountingStatusBadge from './ExpenseAccountingStatusBadge';
import { UnitStatusType } from '@/features/unit/expense-accounting/socket-processing/types';

describe('ExpenseAccountingStatusBadge', () => {
  test('renders error badge and calls onOpenErrors on click', () => {
    const onOpenErrors = jest.fn();

    const statuses = {
      '1-10': {
        status: UnitStatusType.FAILED,
        calcId: 'calc-1',
        unitData: null,
        errors: [{ message: 'err', code: 'E1' }],
      },
    };

    const errors = [{ message: 'err', code: 'E1' }];

    render(
      <ExpenseAccountingStatusBadge
        statuses={statuses}
        errors={errors}
        isConnected={true}
        onOpenErrors={onOpenErrors}
      />,
    );

    const button = screen.getByRole('button', {
      name: /есть ошибки/i,
    });

    fireEvent.click(button);

    expect(onOpenErrors).toHaveBeenCalledTimes(1);
  });

  test('renders processing state', () => {
    const statuses = {
      '1-10': {
        status: UnitStatusType.PROCESSING,
        calcId: 'calc-1',
        unitData: null,
        errors: [],
      },
    };

    render(
      <ExpenseAccountingStatusBadge
        statuses={statuses}
        errors={[]}
        isConnected={true}
        onOpenErrors={jest.fn()}
      />,
    );

    expect(screen.getByText(/идет расчёт/i)).toBeInTheDocument();
  });

  test('renders completed state', () => {
    const statuses = {
      '1-10': {
        status: UnitStatusType.DONE,
        calcId: 'calc-1',
        unitData: null,
        errors: [],
      },
    };

    render(
      <ExpenseAccountingStatusBadge
        statuses={statuses}
        errors={[]}
        isConnected={true}
        onOpenErrors={jest.fn()}
      />,
    );

    expect(screen.getByText(/расчёт завершён/i)).toBeInTheDocument();
  });

  test('renders connecting state', () => {
    render(
      <ExpenseAccountingStatusBadge
        statuses={{}}
        errors={[]}
        isConnected={false}
        onOpenErrors={jest.fn()}
      />,
    );

    expect(screen.getByText(/подключение/i)).toBeInTheDocument();
  });
});
