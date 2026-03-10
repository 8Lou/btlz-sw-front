import { parsePercentInput } from './parsers';

describe('parsers', () => {
  describe('parsePercentInput', () => {
    it('parses percentage string to decimal', () => {
      expect(parsePercentInput('50%')).toBe(0.5);
      expect(parsePercentInput('100%')).toBe(1);
      expect(parsePercentInput('25%')).toBe(0.25);
    });

    it('handles comma as decimal separator', () => {
      expect(parsePercentInput('12,5%')).toBe(0.125);
    });

    it('strips whitespace', () => {
      expect(parsePercentInput('  50%  ')).toBe(0.5);
    });

    it('returns null for empty string', () => {
      expect(parsePercentInput('')).toBeNull();
      expect(parsePercentInput('   ')).toBeNull();
    });

    it('returns null for invalid input', () => {
      expect(parsePercentInput('abc')).toBeNull();
      expect(parsePercentInput('--')).toBeNull();
    });
  });
});
