import { renderHook } from '@testing-library/react';

import { useUnitCalcWatch } from './useUnitCalcWatch';
import { UnitStatusType } from '@/features/unit/expense-accounting/socket-processing/types';

const mockRefetchRow = jest.fn();

jest.mock('./useRefetchRow', () => ({
  useRefetchRow: () => mockRefetchRow,
}));

describe('useUnitCalcWatch', () => {
  beforeEach(() => {
    mockRefetchRow.mockClear();
  });

  test('returns session-level errors even when calcId is empty', () => {
    const calcSignalErrors = [
      {
        message: 'Tax settings are missing',
        code: 'FAILED',
        date: '2026-04-15',
      },
    ];

    const { result } = renderHook(() =>
      useUnitCalcWatch({
        statuses: {
          '776-170522623': {
            status: UnitStatusType.FAILED,
            calcId: '',
            errors: calcSignalErrors,
          },
        },
        calcSignalErrors,
        patchRow: jest.fn(),
      }),
    );

    expect(result.current.calcErrors).toEqual(calcSignalErrors);
  });
});
