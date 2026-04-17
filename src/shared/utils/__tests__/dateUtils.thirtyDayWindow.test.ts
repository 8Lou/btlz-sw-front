import { getThirtyDayDataWindowStartDate } from '../dateUtils';

describe('getThirtyDayDataWindowStartDate', () => {
  it('uses sliding 30 days ending yesterday when selected month has not started', () => {
    const today = new Date(2026, 3, 17);
    const start = getThirtyDayDataWindowStartDate(12, 2026, today);
    expect(start.getFullYear()).toBe(2026);
    expect(start.getMonth()).toBe(2);
    expect(start.getDate()).toBe(18);
  });

  it('uses first day of previous calendar month when selected month has started or passed', () => {
    const today = new Date(2026, 3, 17);
    const start = getThirtyDayDataWindowStartDate(2, 2026, today);
    expect(start.getFullYear()).toBe(2026);
    expect(start.getMonth()).toBe(0);
    expect(start.getDate()).toBe(1);
  });

  it('for February 2026 uses January 1 as window start (example from spec)', () => {
    const today = new Date(2026, 3, 17);
    const start = getThirtyDayDataWindowStartDate(2, 2026, today);
    expect(start).toEqual(new Date(2026, 0, 1));
  });

  it('for January 2027 uses December 1 2026 once January has already started', () => {
    const today = new Date(2027, 1, 1);
    const start = getThirtyDayDataWindowStartDate(1, 2027, today);
    expect(start).toEqual(new Date(2026, 11, 1));
  });
});
