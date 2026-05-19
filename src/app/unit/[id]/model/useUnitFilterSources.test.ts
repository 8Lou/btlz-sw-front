import { renderHook, waitFor } from '@testing-library/react';
import { getUnitFilterOptions } from '@/api/api';
import { useUnitFilterSources } from './useUnitFilterSources';

jest.mock('@/api/api', () => ({
  getUnitFilterOptions: jest.fn(),
}));

const workspace = { id: 11 } as Parameters<typeof useUnitFilterSources>[0]['workspace'];

const filterOptionsResponse = {
  options: {
    nmId: [
      {
        title: 'SKU 1',
        value: 101,
        count: 1,
        vendorCode: 'vc-1',
        imageUrl: 'image-1',
        sid: 'cab-1',
        isActive: true,
      },
    ],
    tradeMark: [{ title: 'Brand', value: 'brand', count: 1 }],
  },
};

describe('useUnitFilterSources', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (getUnitFilterOptions as jest.Mock).mockResolvedValue(filterOptionsResponse);
  });

  it('does not request options while disabled', () => {
    const { result } = renderHook(() =>
      useUnitFilterSources({ workspace, revalidationFlag: false, enabled: false }),
    );

    expect(getUnitFilterOptions).not.toHaveBeenCalled();
    expect(result.current.filtersData).toBeUndefined();
  });

  it('requests options when enabled and maps nmId metadata', async () => {
    const { result } = renderHook(() =>
      useUnitFilterSources({ workspace, revalidationFlag: true, enabled: true }),
    );

    await waitFor(() => expect(result.current.filtersData).toBeDefined());

    expect(getUnitFilterOptions).toHaveBeenCalledWith(11, {}, expect.any(AbortSignal));
    expect(result.current.filtersData?.find((source) => source.type === 'nmId')?.values).toEqual([
      {
        title: 'vc-1',
        value: '101',
        vendorCode: 'vc-1',
        imageUrl: 'image-1',
        sid: 'cab-1',
        isActive: true,
      },
    ]);
  });

  it('requests category-filtered options for popover filters', async () => {
    const { result } = renderHook(() =>
      useUnitFilterSources({ workspace, revalidationFlag: true, enabled: true }),
    );

    await waitFor(() => expect(result.current.filtersData).toBeDefined());

    result.current.onCategoryFiltersChange({ brand: ['brand'] });

    await waitFor(() => expect(getUnitFilterOptions).toHaveBeenCalledTimes(2));

    expect(getUnitFilterOptions).toHaveBeenLastCalledWith(
      11,
      { tradeMark: ['brand'] },
      expect.any(AbortSignal),
    );
  });
});
