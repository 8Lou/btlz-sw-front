export const ColorSchemes = {
  dynamics: {
    up: '#17C653',
    down: '#F8285A',
  },
  forecastRatios: {
    lessThen70: '#F8285A',
    from70To85: '#F6B100',
    from85To100: '#FF956E',
    above100: '#17C653',
  },
  daily: {
    up: '#17C653',
    down: '#F8285A',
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
    lessThen7: '#F8285A',
    from7To14: '#F6B100',
    from14To21: '#FF956E',
    from21To40: '#17C653',
    from40To70: '#17C653',
    above70: '#17C653',
  },
  krrrPercent: {
    equalTo0: '#FFFFF',
    lessThen0: '#F8285A',
    lessThen20Percents: '#F8285A',
    from20To30: '#F6B100',
    from30To50: '#FF956E',
    from50To70: '#17C653',
    from70to80: '#17C653',
    above80: '#17C653',
  },
  warnings: {
    lessThen2: '#FFFFFF',
    from2To5: '#FBDE69',
    from5To8: '#FFC062',
    above8: '#FF416F',
  },
};

export function getDynamicsColor(value: number): string {
  return value > 0 ? ColorSchemes.dynamics.up : ColorSchemes.dynamics.down;
}

export function getAdvDynamicsColor(value: number): string {
  return value < 0 ? ColorSchemes.dynamics.up : ColorSchemes.dynamics.down;
}

export function getForecastRatioColor(value: number): string {
  if (value < 0.7) return ColorSchemes.forecastRatios.lessThen70;
  if (value < 0.85) return ColorSchemes.forecastRatios.from70To85;
  if (value < 1) return ColorSchemes.forecastRatios.from85To100;
  return ColorSchemes.forecastRatios.above100;
}

export function getAdvForecastRatioColor(value: number): string {
  return value < 1 ? ColorSchemes.forecastRatios.above100 : ColorSchemes.forecastRatios.lessThen70;
}

export function getDailyColor(fact: number, plan: number): string {
  return fact >= plan ? ColorSchemes.daily.up : ColorSchemes.daily.down;
}

export function getAdvDailyColor(fact: number, plan: number): string {
  return fact <= plan ? ColorSchemes.daily.up : ColorSchemes.daily.down;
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

export function getGradientColor(value: number, gradient: string[] = ColorSchemes.gradient): string {
  const normalizedValue = Math.max(0, Math.min(1, value));
  const index = Math.floor(normalizedValue * (gradient.length - 1));
  return gradient[index] || gradient[gradient.length - 1];
}

export function getLocalizationPercentColor(value: number): string {
  if (value <= 0) {
    return '#E37E73';
  }
  return getGradientColor(value);
}

export function getWarningsCountColor(value: number): string {
  if (value < 2) return ColorSchemes.warnings.lessThen2;
  if (value < 5) return ColorSchemes.warnings.from2To5;
  if (value < 8) return ColorSchemes.warnings.from5To8;
  return ColorSchemes.warnings.above8;
}

