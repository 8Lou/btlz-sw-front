export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const match = hex.replace('#', '').match(/^([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i);

  if (!match) return null;

  return {
    r: parseInt(match[1], 16),
    g: parseInt(match[2], 16),
    b: parseInt(match[3], 16),
  };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (v: number) => Math.round(v).toString(16).padStart(2, '0');

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}
export function interpolateHexColor(from: string, to: string, t: number): string {
  const fromRgb = hexToRgb(from);
  const toRgb = hexToRgb(to);

  if (!fromRgb || !toRgb) return from;

  const clampT = Math.min(1, Math.max(0, t));
  const r = fromRgb.r + (toRgb.r - fromRgb.r) * clampT;
  const g = fromRgb.g + (toRgb.g - fromRgb.g) * clampT;
  const b = fromRgb.b + (toRgb.b - fromRgb.b) * clampT;

  return rgbToHex(r, g, b);
}
