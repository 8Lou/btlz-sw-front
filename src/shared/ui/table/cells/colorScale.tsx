type Color = string;

interface ColorScaleOptions {
  colors: readonly Color[];
  breakpoints: number[];
}

export type ColorScaleFunction = (value: number) => Color;

function hexToRgb(hex: Color): [number, number, number] {
  const clean = hex.replace('#', '');
  const int = parseInt(clean, 16);
  return [(int >> 16) & 255, (int >> 8) & 255, int & 255];
}

function rgbToHex(r: number, g: number, b: number): Color {
  return '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
}

function interpolateColor(colorA: Color, colorB: Color, t: number): Color {
  const [r1, g1, b1] = hexToRgb(colorA);
  const [r2, g2, b2] = hexToRgb(colorB);
  return rgbToHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
}

function isAscending(arr: number[]): boolean {
  return arr.every((v, i) => i === 0 || v > arr[i - 1]);
}

/**
 * @example
 * const scale = createColorScale({
 *   colors: ["#e74c3c", "#f1c40f", "#27ae60"],
 *   breakpoints: [10, 15, 25],
 * });
 * scale(10); // "#e74c3c"
 * scale(15); // "#f1c40f"
 * scale(25); // "#27ae60"
 */
export function createColorScale(options: ColorScaleOptions): ColorScaleFunction {
  const { colors, breakpoints } = options;

  if (colors.length < 2) {
    throw new Error('At least 2 colors are required');
  }
  if (breakpoints.length < 2) {
    throw new Error('At least 2 breakpoints are required (min and max)');
  }
  if (!isAscending(breakpoints)) {
    throw new Error('Breakpoints must be in strictly ascending order');
  }

  const min = breakpoints[0];
  const max = breakpoints[breakpoints.length - 1];
  const bpSegments = breakpoints.length - 1;
  const colorSegments = colors.length - 1;

  return function getColor(value: number): Color {
    if (value <= min) return colors[0];
    if (value >= max) return colors[colors.length - 1];

    let t = 0;
    for (let i = 0; i < bpSegments; i++) {
      if (value <= breakpoints[i + 1]) {
        const localT = (value - breakpoints[i]) / (breakpoints[i + 1] - breakpoints[i]);
        t = (i + localT) / bpSegments;
        break;
      }
    }

    const scaled = t * colorSegments;
    const index = Math.min(Math.floor(scaled), colorSegments - 1);
    const remainder = scaled - index;

    return interpolateColor(colors[index], colors[index + 1], remainder);
  };
}

const COLORS = {
  WHITE: '#ffffff',
  PINK: '#f4cccc',
  RED: '#e67c73',
  ORANGE: '#f3a96d',
  YELLOW: '#fbd880',
  GREEN_LIGHT: '#abc978',
  GREEN: '#57bb8a',
} as const;

const CHECKLIST_CONVERSION_SUM_STOPS = [
  '#56BA89',
  '#ABC978',
  '#FED566',
  '#F3A96C',
  '#E67B73',
] as const;

const CHECKLIST_CARD_CR_GRADIENT_STOPS = [
  '#E99899',
  '#F4B780',
  '#FED565',
  '#B8C256',
  '#70AC47',
] as const;

const CHECKLIST_NEGATIVE_STOPS = ['#ffffff', '#E67B73'] as const;
const CHECKLIST_WARNING_STOPS = ['#ffffff', '#FFD666'] as const;
const CHECKLIST_AVG_PRICE_STOPS = ['#FFFFFF', '#E67C73'] as const;
const CHECKLIST_WHITE_TO_GREEN_STOPS = ['#FFFFFF', '#57BB89'] as const;
const CHECKLIST_SPP_GREEN_STOPS = ['#D4EDE2', '#57BB89'] as const;
const CHECKLIST_WARNINGS_SEVERITY_STOPS = ['#F4CCCC', '#EA9999', '#E06666'] as const;

export const COLOR_SCALES = {
  unit: (breakpoints: number[]) => {
    return createColorScale({
      colors: [COLORS.RED, COLORS.YELLOW, COLORS.GREEN],
      breakpoints: breakpoints,
    });
  },
  checklist: (breakpoints: number[]) => {
    return createColorScale({
      colors: [COLORS.WHITE, COLORS.GREEN],
      breakpoints: breakpoints,
    });
  },
  cr: (breakpoints: number[]) => {
    return createColorScale({
      colors: [COLORS.PINK, COLORS.ORANGE, COLORS.YELLOW, COLORS.GREEN_LIGHT, COLORS.GREEN],
      breakpoints: breakpoints,
    });
  },
  conversionsSumGradient: () =>
    createColorScale({
      colors: CHECKLIST_CONVERSION_SUM_STOPS,
      breakpoints: [0, 1],
    }),
  conversionsCardCrGradient: () =>
    createColorScale({
      colors: CHECKLIST_CARD_CR_GRADIENT_STOPS,
      breakpoints: [0, 1],
    }),
  checklistNegative: (breakpoints: number[]) =>
    createColorScale({
      colors: CHECKLIST_NEGATIVE_STOPS,
      breakpoints,
    }),
  checklistWarning: (breakpoints: number[]) =>
    createColorScale({
      colors: CHECKLIST_WARNING_STOPS,
      breakpoints,
    }),
  checklistAvgPrice: (breakpoints: number[]) =>
    createColorScale({
      colors: CHECKLIST_AVG_PRICE_STOPS,
      breakpoints,
    }),
  checklistWhiteToGreen: (breakpoints: number[]) =>
    createColorScale({
      colors: CHECKLIST_WHITE_TO_GREEN_STOPS,
      breakpoints,
    }),
  checklistSppGreen: (breakpoints: number[]) =>
    createColorScale({
      colors: CHECKLIST_SPP_GREEN_STOPS,
      breakpoints,
    }),
  checklistWarningsSeverity: () =>
    createColorScale({
      colors: CHECKLIST_WARNINGS_SEVERITY_STOPS,
      breakpoints: [1, 2, 3],
    }),
};
