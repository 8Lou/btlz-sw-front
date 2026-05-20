import { act, renderHook, waitFor } from '@testing-library/react';
import type { FilterSource } from './useFilterController';
import { useFilterController } from './useFilterController';

const baseFilterSources: FilterSource[] = [
  {
    label: 'SKU',
    type: 'nmId',
    values: [
      {
        title: 'SKU 1',
        value: '101',
        vendorCode: 'vc-1',
        imageUrl: 'image-1',
        sid: 'cab-1',
        isActive: true,
      },
      {
        title: 'SKU 2',
        value: '102',
        vendorCode: 'vc-2',
        sid: 'cab-1',
        isActive: true,
      },
      {
        title: 'SKU 3',
        value: '103',
        vendorCode: 'vc-3',
        sid: 'cab-2',
        isActive: false,
      },
    ],
  },
  {
    label: 'Бренды',
    type: 'brand',
    values: [{ title: 'Brand', value: 'brand' }],
  },
];

describe('useFilterController', () => {
  it('applies selectedSkuIdsSeed and exposes selected SKU metadata', async () => {
    const { result } = renderHook(() =>
      useFilterController({
        filterSources: baseFilterSources,
        selectedSkuIdsSeed: [0, 2],
        applySeedWhileActive: true,
      }),
    );

    await waitFor(() => {
      expect(result.current.getSelectedSkuItems().map((item) => item.nmId)).toEqual(['101', '103']);
    });

    expect(result.current.getSelectedSkuItems()).toEqual([
      expect.objectContaining({ nmId: '101', sid: 'cab-1', isActive: true }),
      expect.objectContaining({ nmId: '103', sid: 'cab-2', isActive: false }),
    ]);
  });

  it('keeps selected SKU outside current filtered view when restriction is disabled', async () => {
    const filteredSkuSources: FilterSource[] = [
      {
        label: 'SKU',
        type: 'nmId',
        values: [baseFilterSources[0].values[1]],
      },
    ];

    const { result } = renderHook(() =>
      useFilterController({
        filterSources: baseFilterSources,
        skuFilterSources: filteredSkuSources,
        selectedSkuIdsSeed: [0, 1],
        applySeedWhileActive: true,
        restrictToSkuItems: false,
      }),
    );

    await waitFor(() => {
      expect(result.current.getSelectedSkuItems().map((item) => item.nmId)).toEqual(['101', '102']);
    });

    act(() => {
      result.current.filterProps.onSkuApply?.([1]);
    });

    expect(result.current.getSelectedSkuItems().map((item) => item.nmId)).toEqual(['101', '102']);
  });
});
