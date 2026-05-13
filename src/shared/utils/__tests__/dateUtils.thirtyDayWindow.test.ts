import { getThirtyDayDataWindowStartDate } from '../dateUtils';

describe('getThirtyDayDataWindowStartDate', () => {
  it('uses sliding 30 days ending yesterday when selected month has not started', () => {
    const today = new Date(2026, 3, 17);
    const start = getThirtyDayDataWindowStartDate(12, 2026, today);

    expect(start.getFullYear()).toBe(2026);
    expect(start.getMonth()).toBe(2);
    expect(start.getDate()).toBe(18);
  });

  it('uses 30 days before first day of month when selected month has started or passed', () => {
    const today = new Date(2026, 3, 17);
    const start = getThirtyDayDataWindowStartDate(2, 2026, today);

    expect(start.getFullYear()).toBe(2026);
    expect(start.getMonth()).toBe(0);
    expect(start.getDate()).toBe(2);
  });

  it('for February 2026 uses Feb 1 minus 30 days as window start', () => {
    const today = new Date(2026, 3, 17);
    const start = getThirtyDayDataWindowStartDate(2, 2026, today);

    expect(start).toEqual(new Date(2026, 0, 2));
  });

  it('for January 2027 uses Dec 2 2026 once January has already started', () => {
    const today = new Date(2027, 1, 1);
    const start = getThirtyDayDataWindowStartDate(1, 2027, today);

    expect(start).toEqual(new Date(2026, 11, 2));
  });

  it('for November 2026 uses Oct 2 (30 days before Nov 1), not Oct 1', () => {
    const today = new Date(2026, 11, 15);
    const start = getThirtyDayDataWindowStartDate(11, 2026, today);

    expect(start).toEqual(new Date(2026, 9, 2));
  });
});
