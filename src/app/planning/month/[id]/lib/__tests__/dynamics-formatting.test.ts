import {
  DYNAMICS_BG,
  DYNAMICS_BG_CLASS,
  getDynamicsBackgroundClassName,
  getDynamicsBackgroundStyle,
  getDynamicsBgStyleForRow,
} from '../dynamics-formatting';

describe('dynamics-formatting helpers', () => {
  describe('getDynamicsBackgroundStyle', () => {
    it('returns positive background for values > 0', () => {
      expect(getDynamicsBackgroundStyle(10)).toEqual({ backgroundColor: DYNAMICS_BG.positive });
    });

    it('returns negative background for values < 0', () => {
      expect(getDynamicsBackgroundStyle(-5)).toEqual({ backgroundColor: DYNAMICS_BG.negative });
    });

    it('returns neutral background for value 0', () => {
      expect(getDynamicsBackgroundStyle(0)).toEqual({ backgroundColor: DYNAMICS_BG.neutral });
    });
  });

  describe('getDynamicsBackgroundClassName', () => {
    it('returns positive class for values > 0', () => {
      expect(getDynamicsBackgroundClassName(1)).toBe(DYNAMICS_BG_CLASS.positive);
    });

    it('returns negative class for values < 0', () => {
      expect(getDynamicsBackgroundClassName(-1)).toBe(DYNAMICS_BG_CLASS.negative);
    });

    it('returns neutral class for value 0', () => {
      expect(getDynamicsBackgroundClassName(0)).toBe(DYNAMICS_BG_CLASS.neutral);
    });
  });

  describe('getDynamicsBgStyleForRow', () => {
    it('falls back to 0 when ordersDynamicsPrevMonth is null or undefined', () => {
      expect(
        getDynamicsBgStyleForRow({
          nmId: 1,
          ordersDynamicsPrevMonth: null,
        }),
      ).toEqual({ backgroundColor: DYNAMICS_BG.neutral });

      expect(
        getDynamicsBgStyleForRow({
          nmId: 2,
          ordersDynamicsPrevMonth: undefined,
        }),
      ).toEqual({ backgroundColor: DYNAMICS_BG.neutral });
    });

    it('delegates to getDynamicsBackgroundStyle with the value from row', () => {
      expect(
        getDynamicsBgStyleForRow({
          nmId: 3,
          ordersDynamicsPrevMonth: 0.1,
        }),
      ).toEqual({ backgroundColor: DYNAMICS_BG.positive });
    });
  });
});
