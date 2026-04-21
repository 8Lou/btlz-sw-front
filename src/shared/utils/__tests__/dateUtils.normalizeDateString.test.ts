import { normalizeDateString } from '../dateUtils';

describe('normalizeDateString', () => {
  it('converts DD.MM.YYYY to YYYY-MM-DD', () => {
    expect(normalizeDateString('16.04.2026')).toBe('2026-04-16');
  });

  it('converts DD.MM.YYYY HH:mm to YYYY-MM-DD (strips time)', () => {
    expect(normalizeDateString('16.04.2026 14:30')).toBe('2026-04-16');
  });

  it('converts DD.MM.YYYY HH:mm:ss to YYYY-MM-DD (strips time)', () => {
    expect(normalizeDateString('16.04.2026 14:30:00')).toBe('2026-04-16');
  });

  it('converts M/D/YYYY (US) to YYYY-MM-DD: month first', () => {
    expect(normalizeDateString('12/3/2025')).toBe('2025-12-03');
  });

  it('converts MM/DD/YYYY (US) to YYYY-MM-DD', () => {
    expect(normalizeDateString('04/16/2026')).toBe('2026-04-16');
  });

  it('converts M/D/YYYY HH:mm to YYYY-MM-DD (strips time)', () => {
    expect(normalizeDateString('12/3/2025 10:00')).toBe('2025-12-03');
  });

  it('passes through YYYY-MM-DD unchanged', () => {
    expect(normalizeDateString('2025-01-01')).toBe('2025-01-01');
  });

  it('slices ISO datetime to date only', () => {
    expect(normalizeDateString('2025-01-01T12:30:00')).toBe('2025-01-01');
  });

  it('passes through unrecognized strings unchanged', () => {
    expect(normalizeDateString('not-a-date')).toBe('not-a-date');
  });

  it('passes through invalid date values unchanged', () => {
    expect(normalizeDateString('32.13.2025')).toBe('32.13.2025');
  });

  it('passes through ISO-shaped but invalid dates unchanged', () => {
    expect(normalizeDateString('9999-99-99')).toBe('9999-99-99');
  });
});
