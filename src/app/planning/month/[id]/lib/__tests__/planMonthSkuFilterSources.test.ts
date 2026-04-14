import type { FilterSource } from '@/features/filter-controller';
import { filterFilterSourcesToPlannedNmIds } from '../planMonthSkuFilterSources';

describe('filterFilterSourcesToPlannedNmIds', () => {
  const sources: FilterSource[] = [
    {
      label: 'Категория',
      type: 'category',
      values: [{ title: 'A', value: 'A' }],
    },
    {
      label: 'Артикул',
      type: 'nmId',
      values: [
        { title: 'One', value: '10' },
        { title: 'Two', value: '20' },
        { title: 'Three', value: '30' },
      ],
    },
  ];

  it('returns undefined for undefined sources', () => {
    expect(filterFilterSourcesToPlannedNmIds(undefined, [10])).toBeUndefined();
  });

  it('clears nmId values when planned list is empty', () => {
    expect(filterFilterSourcesToPlannedNmIds(sources, [])).toEqual([
      sources[0],
      { ...sources[1], values: [] },
    ]);
  });

  it('keeps only nmId entries present in plannedNmIds', () => {
    expect(filterFilterSourcesToPlannedNmIds(sources, [10, 30])).toEqual([
      sources[0],
      {
        ...sources[1],
        values: [
          { title: 'One', value: '10' },
          { title: 'Three', value: '30' },
        ],
      },
    ]);
  });
});
