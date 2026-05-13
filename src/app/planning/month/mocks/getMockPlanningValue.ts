// TODO remove when will connect api
function deterministicRatio(seed: number, columnId: string): number {
  let h = 0;
  const str = String(seed) + columnId;

  for (let i = 0; i < str.length; i++) {
    h = ((h << 5) - h + str.charCodeAt(i)) | 0;
  }

  return (Math.abs(h) % 10000) / 10000;
}

const MOCK_RANGES: Record<string, { min: number; max: number }> = {
  price_before_spp: { min: 80, max: 400 },
  price_with_spp: { min: 75, max: 380 },
  buyout_percent: { min: 0.5, max: 0.95 },
  margin_before_drr: { min: 0.08, max: 0.28 },
  sebes_rub: { min: 40, max: 200 },
  markirovka_rub: { min: 5, max: 50 },
  perc_mp: { min: 0.1, max: 0.2 },
  delivery_mp: { min: 3, max: 25 },
  hranenie_rub: { min: 1, max: 10 },
  acquiring_perc: { min: 0.02, max: 0.04 },
  tax_total_perc: { min: 0.04, max: 0.08 },
  priemka_rub: { min: 0, max: 5 },
  additional_costs: { min: 0, max: 20 },
  spp: { min: 2, max: 15 },
  margin_with_drr: { min: 0.06, max: 0.22 },
  buyout_before_drr: { min: -150, max: 400 },
  buyout_after_drr: { min: -100, max: 350 },
};

export function getMockPlanningValue(columnId: string, seed: number = 0): number {
  const range = MOCK_RANGES[columnId];

  if (!range) return 0;

  const ratio = deterministicRatio(seed, columnId);

  return range.min + ratio * (range.max - range.min);
}
