export const ColorSchemes = {
  dynamics: {
    up: '#327F20',
    down: 'var(--color-danger)',
  },
  advForecast: {
    lessThen100: '#2EA66B',
    above100: '#E06666',
  },
  forecastRatios: {
    lessThen70: 'var(--color-danger)',
    from70To85: '#F1AA38',
    from85To100: '#6AA84F',
    above100: '#2EA66B',
  },
  daily: {
    up: 'var(--color-success-light)',
    down: 'var(--color-danger-light)',
  },
  gradient: [
    '#E37E73',
    '#FF7F65',
    '#FF9B65',
    '#FFB565',
    '#FFD565',
    '#E1DF5F',
    '#97E15F',
    '#58BC8A',
    '#44CE89',
    '#34DB88',
    '#1FE682',
  ],
  stocksEnoughFor: {
    lessThen7: '#BB271A',
    from7To14: '#EDCDCC',
    from14To21: '#F8E5D0',
    from21To40: '#DCE9D5',
    from40To70: '#F8E5D0',
    above70: '#EDCDCC',
  },
  krrrPercent: {
    equalTo0: '#FFFFF',
    lessThen0: '#BB271A',
    lessThen20Percents: '#DF9D9B',
    from20To30: '#EDCDCC',
    from30To50: '#F8E5D0',
    from50To70: '#DCE9D5',
    from70to80: '#9DC283',
    above80: '#71B98D',
  },
  warnings: {
    lessThen2: 'var(--color-white)',
    from2To5: '#F9D878',
    from5To8: '#E7AB76',
    above8: '#E37E73',
  },
  abcAnalysis: {
    default: 'var(--color-white)',
    hold: '#CDD9F5',
    develop: '#BFE0CE',
    merge: '#EDCDCD',
    top: '#70B98E',
  },
};

export function getAdvForecastColor(value: number): string {
  return value > 1 ? ColorSchemes.advForecast.above100 : ColorSchemes.advForecast.lessThen100;
}

export function getDynamicsColor(value: number): string {
  return value > 0 ? ColorSchemes.dynamics.up : ColorSchemes.dynamics.down;
}

export function getForecastRatioColor(value: number): string {
  let color: string;

  if (value < 0.7) {
    color = ColorSchemes.forecastRatios.lessThen70;
  } else if (value < 0.85) {
    color = ColorSchemes.forecastRatios.from70To85;
  } else if (value < 1) {
    color = ColorSchemes.forecastRatios.from85To100;
  } else {
    color = ColorSchemes.forecastRatios.above100;
  }

  return color;
}

export function getStocksEnoughForColor(value: number): string {
  if (value <= 7) return ColorSchemes.stocksEnoughFor.lessThen7;

  if (value < 14) return ColorSchemes.stocksEnoughFor.from7To14;

  if (value < 21) return ColorSchemes.stocksEnoughFor.from14To21;

  if (value < 40) return ColorSchemes.stocksEnoughFor.from21To40;

  if (value < 70) return ColorSchemes.stocksEnoughFor.from40To70;

  return ColorSchemes.stocksEnoughFor.above70;
}

export function getKrrrPercentColor(value: number): string {
  if (value === 0) return ColorSchemes.krrrPercent.equalTo0;

  if (value < 0) return ColorSchemes.krrrPercent.lessThen0;

  if (value < 0.2) return ColorSchemes.krrrPercent.lessThen20Percents;

  if (value < 0.3) return ColorSchemes.krrrPercent.from20To30;

  if (value < 0.5) return ColorSchemes.krrrPercent.from30To50;

  if (value < 0.7) return ColorSchemes.krrrPercent.from50To70;

  if (value < 0.8) return ColorSchemes.krrrPercent.from70to80;

  return ColorSchemes.krrrPercent.above80;
}

export function getGradientColor(
  value: number,
  gradient: string[] = ColorSchemes.gradient,
): string {
  const normalizedValue = Math.max(0, Math.min(1, value));
  const index = Math.floor(normalizedValue * (gradient.length - 1));

  return gradient[index] || gradient[gradient.length - 1];
}

export function getLocalizationPercentColor(value: number): string {
  if (value <= 0.5) {
    return '#E37E73';
  }

  if (value <= 0.6) {
    return '#E7AB76';
  }

  if (value <= 0.7) {
    return '#F9D878';
  }

  if (value < 0.85) {
    return '#B1C780';
  }

  if (value >= 0.85) {
    return '#71B98D';
  }

  return getGradientColor(value);
}

export function getWarningsCountColor(value: number): string {
  if (value < 2) return ColorSchemes.warnings.lessThen2;

  if (value < 5) return ColorSchemes.warnings.from2To5;

  if (value < 8) return ColorSchemes.warnings.from5To8;

  return ColorSchemes.warnings.above8;
}

export function getAbcAnalysisColor(value: string): string {
  const category = (value || '').toLowerCase();

  if (category.includes('удерж')) return ColorSchemes.abcAnalysis.hold;

  if (category.includes('развивать')) return ColorSchemes.abcAnalysis.develop;

  if (category.includes('сливать')) return ColorSchemes.abcAnalysis.merge;

  if (category.includes('топ')) return ColorSchemes.abcAnalysis.top;

  return ColorSchemes.abcAnalysis.default;
}

export function getDailyPlanColor(actualValue: number, planValue: number): string {
  return actualValue >= planValue ? ColorSchemes.daily.up : ColorSchemes.daily.down;
}

export function getDailyPlanColorForAdv(actualValue: number, planValue: number): string {
  return actualValue <= planValue ? ColorSchemes.daily.up : ColorSchemes.daily.down;
}
