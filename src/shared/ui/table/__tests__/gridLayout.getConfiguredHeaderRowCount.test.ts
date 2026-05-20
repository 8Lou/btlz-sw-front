import type { HeaderGroup } from '@tanstack/react-table';
import { getConfiguredHeaderRowCount } from '../gridLayout';

const makeHeaderGroups = (count: number): HeaderGroup<unknown>[] =>
  Array.from({ length: count }, (_, index) => ({ id: `group-${index}` })) as HeaderGroup<unknown>[];

describe('getConfiguredHeaderRowCount', () => {
  it('returns headerGroups.length when headerGridRows is not set', () => {
    const headerGroups = makeHeaderGroups(3);

    expect(getConfiguredHeaderRowCount(headerGroups)).toBe(3);
    expect(getConfiguredHeaderRowCount(headerGroups, undefined)).toBe(3);
  });

  it('returns headerGroups.length for empty headerGridRows (falsy override)', () => {
    const headerGroups = makeHeaderGroups(2);

    expect(getConfiguredHeaderRowCount(headerGroups, '')).toBe(2);
  });

  it('parses row count from headerGridRows override', () => {
    const headerGroups = makeHeaderGroups(2);

    expect(
      getConfiguredHeaderRowCount(
        headerGroups,
        'minmax(30px,auto) minmax(30px,auto) minmax(30px,auto)',
      ),
    ).toBe(3);
    expect(getConfiguredHeaderRowCount(headerGroups, '60px 30px')).toBe(2);
    expect(getConfiguredHeaderRowCount(headerGroups, 'auto')).toBe(1);
  });

  it('trims leading and trailing whitespace before counting tokens', () => {
    const headerGroups = makeHeaderGroups(1);

    expect(getConfiguredHeaderRowCount(headerGroups, '  60px   30px  ')).toBe(2);
  });

  it('keeps configured row count when visible header groups shrink (section collapse)', () => {
    const collapsedHeaderGroups = makeHeaderGroups(2);

    const configuredCount = getConfiguredHeaderRowCount(
      collapsedHeaderGroups,
      'minmax(30px,auto) minmax(30px,auto) minmax(30px,auto)',
    );

    expect(collapsedHeaderGroups.length).toBe(2);
    expect(configuredCount).toBe(3);
    expect(configuredCount + 1).toBe(4);
  });

  it('returns 0 for whitespace-only headerGridRows', () => {
    const headerGroups = makeHeaderGroups(3);

    expect(getConfiguredHeaderRowCount(headerGroups, '   ')).toBe(0);
  });
});
