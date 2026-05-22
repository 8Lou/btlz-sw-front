'use client';

import clsx from 'clsx';
import { Check } from 'lucide-react';
import { TARIFF_FEATURES } from '@/entities/tariff';
import { formatCurrencyRub } from '@/utils/format';

type OfferTariff = 'micro' | 'pro';

interface Props {
  offerKey: OfferTariff;
  title: string;
  selected: boolean;
  isMicroDisabled: boolean;
  microBlockedReason: string | null;
  isCurrentTariff: boolean;
  isDowngrade: boolean;
  monthlyPrice: number;
  basePrice: number;
  durationPct: number;
  cabinetPct: number;
  onSelect: () => void;
}

export const TariffOfferCard = ({
  offerKey,
  title,
  selected,
  isMicroDisabled,
  microBlockedReason,
  isCurrentTariff,
  isDowngrade,
  monthlyPrice,
  basePrice,
  durationPct,
  cabinetPct,
  onSelect,
}: Props) => {
  const disabled = isMicroDisabled || isDowngrade;
  const hasDiscount = durationPct + cabinetPct > 0;

  const handleClick = () => {
    if (disabled) return;

    onSelect();
  };

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={handleClick}
      title={
        isDowngrade
          ? 'Для смены на этот тариф свяжитесь с менеджером @X10_support_bot'
          : isMicroDisabled && microBlockedReason
            ? `Превышен лимит выручки: ${microBlockedReason}`
            : isCurrentTariff
              ? 'Кликните, чтобы продлить текущий тариф'
              : undefined
      }
      className={clsx(
        'relative w-full rounded-xl border-2 p-4 text-left transition-all duration-150',
        {
          'border-primary-500 bg-primary-light': selected && !disabled,
          'cursor-pointer border-gray-300 bg-white hover:border-primary-200':
            !selected && !disabled,
          'cursor-not-allowed border-gray-300 bg-gray-100 opacity-60': disabled,
        },
      )}
    >
      {selected && !disabled ? (
        <div className="absolute top-3.5 right-3.5 flex size-[22px] items-center justify-center rounded-full bg-primary-500 text-white">
          <Check size={14} strokeWidth={3} aria-hidden />
        </div>
      ) : null}
      {isCurrentTariff && !selected ? (
        <div className="absolute top-3.5 right-3.5 rounded-full bg-gray-200 px-2 py-0.5 text-[11px] font-medium text-gray-600">
          Текущий
        </div>
      ) : null}

      <div className="mb-1.5 pr-8 text-lg font-semibold text-gray-900">{title}</div>

      <div className="mb-1 text-2xl font-bold text-gray-900">
        {formatCurrencyRub(monthlyPrice)}
        <span className="ml-1 text-[13px] font-normal text-gray-500">/ мес.</span>
      </div>

      <div className="mb-2.5 flex min-h-[22px] flex-wrap items-center gap-1.5 text-xs text-gray-500">
        {hasDiscount ? (
          <>
            <del>{formatCurrencyRub(basePrice)}</del>
            {durationPct > 0 ? (
              <span className="rounded bg-success-light px-1.5 py-0.5 font-semibold text-success">
                −{durationPct}% за период
              </span>
            ) : null}
            {cabinetPct > 0 ? (
              <span className="rounded bg-success-light px-1.5 py-0.5 font-semibold text-success">
                −{cabinetPct}% за кабинеты
              </span>
            ) : null}
          </>
        ) : null}
      </div>

      <ul className="space-y-1 text-[13px] text-gray-700">
        {TARIFF_FEATURES[offerKey].map((line) => (
          <li key={line} className="flex gap-2">
            <span className="text-primary-500" aria-hidden>
              ·
            </span>
            <span>{line}</span>
          </li>
        ))}
      </ul>
      {isMicroDisabled && microBlockedReason ? (
        <p className="mt-3 text-xs text-danger-600">Микро недоступен: {microBlockedReason}</p>
      ) : null}
    </button>
  );
};
