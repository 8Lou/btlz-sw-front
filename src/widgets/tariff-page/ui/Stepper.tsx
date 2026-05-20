'use client';

import type { ChangeEvent } from 'react';
import clsx from 'clsx';

import { STEPPER_STEP_DELTA } from '../lib/editModeQtyConstants';

interface Props {
  value: number;
  min: number;
  onChange: (next: number) => void;
}

export const Stepper = ({ value, min, onChange }: Props) => {
  const handleDec = () => {
    onChange(Math.max(min, value - STEPPER_STEP_DELTA));
  };

  const handleInc = () => {
    onChange(value + STEPPER_STEP_DELTA);
  };

  const handleInput = (e: ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;

    if (raw === '') {
      onChange(min);

      return;
    }

    const n = Number(raw);

    if (!Number.isFinite(n)) return;

    onChange(Math.max(min, Math.floor(n)));
  };

  const isDecDisabled = value <= min;

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        aria-label="Уменьшить"
        disabled={isDecDisabled}
        onClick={handleDec}
        className={clsx(
          'flex size-9 shrink-0 items-center justify-center rounded-lg border text-lg font-medium tabular-nums transition-colors',
          {
            'cursor-not-allowed border-gray-100 bg-gray-50 text-gray-300': isDecDisabled,
            'border-gray-200 bg-white text-gray-800 hover:border-gray-300 hover:bg-gray-50':
              !isDecDisabled,
          },
        )}
      >
        −
      </button>
      <input
        type="number"
        min={min}
        value={value}
        onChange={handleInput}
        className="h-9 w-14 rounded-lg border border-gray-200 bg-white px-2 text-center text-sm font-medium tabular-nums text-gray-900 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
      />
      <button
        type="button"
        aria-label="Увеличить"
        onClick={handleInc}
        className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-white text-lg font-medium tabular-nums text-gray-800 transition-colors hover:border-gray-300 hover:bg-gray-50"
      >
        +
      </button>
    </div>
  );
};
