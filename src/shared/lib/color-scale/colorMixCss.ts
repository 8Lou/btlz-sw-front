/**
 * CSS `color-mix` для интерполяции двух цветов (в т.ч. `var(--color-*)`).
 * @param t 0 — только `from`, 1 — только `to`
 */
export function colorMixCss(from: string, to: string, t: number): string {
  const a = (1 - t) * 100;
  const b = t * 100;

  return `color-mix(in srgb, ${from} ${a}%, ${to} ${b}%)`;
}
