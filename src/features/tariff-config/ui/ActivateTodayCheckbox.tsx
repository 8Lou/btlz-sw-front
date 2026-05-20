'use client';

import { formatCurrencyRub } from '@/utils/format';

interface Props {
  checked: boolean;
  priceRub: number | undefined;
  onToggle: () => void;
}

export const ActivateTodayCheckbox = ({ checked, priceRub, onToggle }: Props) => {
  const handleChange = () => {
    onToggle();
  };

  return (
    <label className="mt-2 flex cursor-pointer items-center gap-2 text-xs text-gray-600">
      <input
        type="checkbox"
        checked={checked}
        onChange={handleChange}
        className="size-3.5 rounded border-gray-300 text-primary-500"
      />
      <span>
        Активировать с сегодня
        {priceRub !== undefined && priceRub > 0 ? (
          <span className="ml-1 tabular-nums text-gray-500">(+{formatCurrencyRub(priceRub)})</span>
        ) : null}
      </span>
    </label>
  );
};
