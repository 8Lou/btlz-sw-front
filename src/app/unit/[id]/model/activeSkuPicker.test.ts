import type { FilterSource } from '@/features/filter-controller';
import type { SkuItem } from '@/features/sku-select';
import { buildActiveSkuDiff, getActiveSkuIdsSeed } from './activeSkuPicker';

const filterSources: FilterSource[] = [
  {
    label: 'SKU',
    type: 'nmId',
    values: [
      { title: 'SKU 1', value: '101', sid: 'cab-1', isActive: true },
      { title: 'SKU 2', value: '102', sid: 'cab-1', isActive: false },
      { title: 'SKU without sid', value: '103', isActive: true },
    ],
  },
  {
    label: 'Бренды',
    type: 'brand',
    values: [{ title: 'Brand', value: 'brand' }],
  },
];

describe('activeSkuPicker logic', () => {
  it('builds selected ids seed only from active nmId options with sid', () => {
    expect(getActiveSkuIdsSeed(filterSources)).toEqual([0]);
  });

  it('builds patch diff only for changed valid SKU items', () => {
    const allItems: SkuItem[] = [
      { id: 0, title: 'SKU 1', nmId: '101', vendorCode: 'vc-1', sid: 'cab-1', isActive: true },
      { id: 1, title: 'SKU 2', nmId: '102', vendorCode: 'vc-2', sid: 'cab-1', isActive: false },
      { id: 2, title: 'SKU 3', nmId: '103', vendorCode: 'vc-3', sid: 'cab-1', isActive: true },
      { id: 3, title: 'No sid', nmId: '104', vendorCode: 'vc-4', isActive: false },
      { id: 4, title: 'Bad nmId', nmId: 'bad', vendorCode: 'vc-5', sid: 'cab-1', isActive: false },
    ];

    const selectedItems = [allItems[0], allItems[1]];

    expect(buildActiveSkuDiff(allItems, selectedItems)).toEqual([
      { sid: 'cab-1', nmId: 102, isActive: true },
      { sid: 'cab-1', nmId: 103, isActive: false },
    ]);
  });
});
