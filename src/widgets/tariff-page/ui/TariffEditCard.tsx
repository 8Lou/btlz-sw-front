'use client';

import type { Dispatch } from 'react';
import type { BillingCabinet } from '@/entities/cabinet';
import { usePricingConfig, type CabinetConfig } from '@/entities/tariff';
import { formatRuDate } from '../lib/cabinetSubscriptionUi';
import { isConfigurePurchaseFlow, type TariffEditIntent } from '../lib/editModeSubscription';
import type { TariffPageAction } from '../model/types';
import { ExtraUsersPicker } from './ExtraUsersPicker';
import { ModulesPicker } from './ModulesPicker';
import { RevenueBar } from './RevenueBar';
import { SkuPacksPicker } from './SkuPacksPicker';
import { TariffConfigurePlaceholder } from './TariffConfigurePlaceholder';
import { TariffSelector } from './TariffSelector';

const SKU_PACK_SIZES = [10, 50, 100, 500] as const;

const DOKUPKA_HINT_CLASS =
  'mt-5 rounded-md border-l-[3px] border-primary-500 bg-primary-light px-3 py-2.5 text-[13px] text-gray-700';

interface Props {
  cabinet: BillingCabinet;
  allCabinets: BillingCabinet[];
  draft: CabinetConfig;
  editIntent: TariffEditIntent;
  dispatch: Dispatch<TariffPageAction>;
}

function cabinetTotalSku(cabinet: BillingCabinet, baseSku: number): number {
  const sub = cabinet.activeSubscription;

  if (!sub) return 0;

  const packSku = SKU_PACK_SIZES.reduce((sum, size) => sum + size * (sub.sku_packs[size] ?? 0), 0);

  return baseSku + packSku;
}

export const TariffEditCard = ({ cabinet, allCabinets, draft, editIntent, dispatch }: Props) => {
  const { data: pricing } = usePricingConfig();
  const sub = cabinet.activeSubscription;
  const showPurchaseSections =
    editIntent === 'dokupka' || isConfigurePurchaseFlow(draft, cabinet, editIntent);
  const showPlaceholder =
    editIntent === 'configure' &&
    sub?.status === 'active' &&
    !isConfigurePurchaseFlow(draft, cabinet, editIntent);
  const hideRevenue = sub?.tariff === 'pro' && editIntent !== 'dokupka';
  const baseSku = pricing?.baseSku[sub?.tariff ?? draft.tariff] ?? 0;
  const totalSku = cabinetTotalSku(cabinet, baseSku);

  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="text-xl font-semibold leading-tight text-gray-900">{cabinet.name}</div>
        <div className="text-sm text-gray-500">
          Всего SKU в кабинете: <b className="font-medium text-gray-700">{totalSku}</b>
        </div>
      </div>

      {!hideRevenue ? (
        <RevenueBar revenue90d={cabinet.revenue90d} isMicro={sub?.tariff === 'micro'} />
      ) : null}

      {sub && draft.explicitRenewal && sub.expires_at ? (
        <div className="mb-4 rounded-md border-l-[3px] border-primary-500 bg-primary-light px-3 py-2.5 text-[13px] text-gray-700">
          Продление стартует после окончания текущего срока ({formatRuDate(sub.expires_at)}).
        </div>
      ) : null}

      <TariffSelector
        cabinet={cabinet}
        draft={draft}
        allCabinets={allCabinets}
        editIntent={editIntent}
        dispatch={dispatch}
      />

      {showPlaceholder ? <TariffConfigurePlaceholder /> : null}

      {sub && !showPurchaseSections && editIntent === 'configure' ? (
        <div className={DOKUPKA_HINT_CLASS}>
          <b>Докупка к текущей подписке.</b> Подключайте модули и расширяйте лимиты до конца
          оплаченного периода. Чтобы продлить тариф — кликните на карточку выше.
        </div>
      ) : null}

      {showPurchaseSections ? (
        <div className="mt-4 space-y-4">
          <ModulesPicker
            draft={draft}
            cabinet={cabinet}
            editIntent={editIntent}
            dispatch={dispatch}
          />
          <SkuPacksPicker
            draft={draft}
            cabinet={cabinet}
            editIntent={editIntent}
            dispatch={dispatch}
          />
          <ExtraUsersPicker
            draft={draft}
            cabinet={cabinet}
            editIntent={editIntent}
            dispatch={dispatch}
          />
        </div>
      ) : null}
    </div>
  );
};
