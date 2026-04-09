import {
  formatCurrencyRub,
  formatNumber,
  formatPercent,
  formatPercentDynamic,
  parseNumberValue,
  parseRubValue,
} from '../format';

describe('format utils', () => {
  describe('formatCurrencyRub', () => {
    it('returns 0 ₽ for nullish or invalid values', () => {
      const normalize = (value: string) => value.replace(/\s/g, ' ');

      expect(normalize(formatCurrencyRub(null))).toBe('0 ₽');
      expect(normalize(formatCurrencyRub(undefined))).toBe('0 ₽');
      expect(normalize(formatCurrencyRub('not-a-number'))).toBe('0 ₽');
    });

    it('formats integer numbers without fraction digits', () => {
      const normalize = (value: string) => value.replace(/\s/g, ' ');

      expect(normalize(formatCurrencyRub(1000))).toBe('1 000 ₽');
      expect(normalize(formatCurrencyRub('2000'))).toBe('2 000 ₽');
    });
  });

  describe('formatPercent', () => {
    it('returns 0,00% for nullish values', () => {
      expect(formatPercent(null)).toBe('0,00%');
      expect(formatPercent(undefined)).toBe('0,00%');
    });

    it('multiplies value by 100 and applies fraction digits', () => {
      expect(formatPercent(0.1234, 2)).toBe('12,34%');
      expect(formatPercent('0.5', 1)).toBe('50,0%');
    });
  });

  describe('formatPercentDynamic', () => {
    it('returns empty string for nullish or non-finite values', () => {
      expect(formatPercentDynamic(null)).toBe('');
      expect(formatPercentDynamic(undefined)).toBe('');
      expect(formatPercentDynamic(Number.NaN)).toBe('');
    });

    it('adds plus sign for positive values and keeps minus for negative', () => {
      expect(formatPercentDynamic(0)).toBe('0%');
      expect(formatPercentDynamic(10)).toBe('+10%');
      expect(formatPercentDynamic(-5)).toBe('-5%');
    });

    it('respects fraction digits', () => {
      expect(formatPercentDynamic(1.234, 1)).toBe('+1,2%');
    });
  });

  describe('formatNumber', () => {
    it('returns 0 for nullish or invalid values', () => {
      expect(formatNumber(null)).toBe('0');
      expect(formatNumber(undefined)).toBe('0');
      expect(formatNumber('abc')).toBe('0');
    });

    it('formats numbers with given fraction digits', () => {
      const normalize = (value: string) => value.replace(/\s/g, ' ');

      expect(normalize(formatNumber(1234.56, 0))).toBe('1 235');
      expect(normalize(formatNumber(1234.56, 2))).toBe('1 234,56');
    });
  });

  describe('parseRubValue', () => {
    it('parses formatted rub string to number', () => {
      expect(parseRubValue('1 234 ₽')).toBe(1234);
      expect(parseRubValue('1 234,5 ₽')).toBe(1234.5);
    });

    it('returns null for empty or invalid string', () => {
      expect(parseRubValue('')).toBeNull();
      expect(parseRubValue('₽')).toBeNull();
      expect(parseRubValue('abc')).toBeNull();
    });
  });

  describe('parseNumberValue', () => {
    it('parses plain and spaced numbers', () => {
      expect(parseNumberValue('1 234')).toBe(1234);
      expect(parseNumberValue('1 234,5')).toBe(1234.5);
    });

    it('returns null for empty string and invalid numbers', () => {
      expect(parseNumberValue('')).toBeNull();
      expect(parseNumberValue('   ')).toBeNull();
      expect(parseNumberValue('abc')).toBeNull();
    });
  });
});
