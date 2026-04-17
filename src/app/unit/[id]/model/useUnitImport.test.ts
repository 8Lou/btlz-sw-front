import { act, renderHook } from '@testing-library/react';

import { useUnitImport } from './useUnitImport';
import type { UnitRow } from './UnitRow';

const mockShowToast = jest.fn();
const mockApiImportUnitData = jest.fn();

jest.mock('@/contexts/ToastContext/ToastContext', () => ({
  useToast: () => ({
    showToast: mockShowToast,
  }),
}));

jest.mock('@/features/unit/import', () => ({
  importUnitData: (...args: unknown[]) => mockApiImportUnitData(...args),
}));

describe('useUnitImport', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  test('passes imported rows to onSuccess after successful import', async () => {
    const onSuccess = jest.fn();
    const rows = [
      {
        nmId: 123,
        vendorCode: 'abc',
        tags: [],
      } as UnitRow,
    ];

    mockApiImportUnitData.mockResolvedValue({
      success: true,
      errors: [],
    });

    const { result } = renderHook(() =>
      useUnitImport({
        workspaceId: 776,
        onSuccess,
      }),
    );

    await act(async () => {
      await result.current.importUnitData(['nmId', 'vendorCode'], rows);
    });

    expect(onSuccess).toHaveBeenCalledWith(rows);
  });
});
