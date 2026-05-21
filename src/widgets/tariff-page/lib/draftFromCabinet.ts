import type { BillingCabinet } from '@/entities/cabinet';
import { ALLOWED_DURATIONS } from '@/app/api-mock/billing/_config/prices';
import { withDefaultActivateFlags } from '@/entities/tariff/lib/defaultActivateFlags';
import type { CabinetConfig, DurationDays, SkuPackSize, TariffKey } from '@/entities/tariff';

import { MIN_OPTION_LINE_QTY } from './editModeQtyConstants';

function emptySkuPacks(): Record<SkuPackSize, number> {
  return {
    10: MIN_OPTION_LINE_QTY,
    50: MIN_OPTION_LINE_QTY,
    100: MIN_OPTION_LINE_QTY,
    500: MIN_OPTION_LINE_QTY,
  };
}

export function allowedDurationsFor(tariff: TariffKey): readonly DurationDays[] {
  return ALLOWED_DURATIONS[tariff] as readonly DurationDays[];
}

export function alignDurationForTariff(tariff: TariffKey, durationDays: DurationDays): DurationDays {
  const list = allowedDurationsFor(tariff);

  if (list.includes(durationDays)) return durationDays;

  return list[0];
}

export function draftFromCabinet(cabinet: BillingCabinet): CabinetConfig {
  const sub = cabinet.activeSubscription;

  if (!sub) {
    const cfg = withDefaultActivateFlags({
      cabinetId: cabinet.sid,
      tariff: 'pro',
      durationDays: 30,
      modules: { gem: false, fin: false },
      skuPacks: emptySkuPacks(),
      extraUsers: MIN_OPTION_LINE_QTY,
    });

    cfg.durationDays = alignDurationForTariff(cfg.tariff, cfg.durationDays);

    return cfg;
  }

  const cfg = withDefaultActivateFlags({
    cabinetId: cabinet.sid,
    tariff: sub.tariff,
    durationDays: sub.durationDays,
    modules: { ...sub.modules },
    skuPacks: { ...sub.sku_packs },
    extraUsers: sub.extra_users,
  });

  cfg.durationDays = alignDurationForTariff(cfg.tariff, cfg.durationDays);

  return cfg;
}
