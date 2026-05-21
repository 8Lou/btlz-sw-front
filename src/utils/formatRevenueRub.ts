const VALUE_1_000_000 = 1_000_000;
const VALUE_1_000 = 1_000;

export function formatMlnShort(n: number): string {
  const mln = n / VALUE_1_000_000;

  return `${mln.toFixed(mln % 1 === 0 ? 0 : 1).replace('.', ',')} млн`;
}

export function formatRevenueRub(n: number): string {
  if (n >= VALUE_1_000_000) {
    const m = n / VALUE_1_000_000;
    const fixed = n % VALUE_1_000_000 === 0 ? 0 : 1;

    return `${m.toFixed(fixed).replace('.', ',')} млн ₽`;
  }

  if (n >= VALUE_1_000) return `${Math.round(n / VALUE_1_000)} тыс ₽`;

  return `${n} ₽`;
}
