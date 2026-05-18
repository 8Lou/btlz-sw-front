'use client';

import clsx from 'clsx';

interface Props {
  isOn: boolean;
  isDisabled: boolean;
  onToggle: () => void;
}

export const ModuleSwitch = ({ isOn, isDisabled, onToggle }: Props) => {
  const handleClick = () => {
    if (isDisabled) return;

    onToggle();
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isOn}
      disabled={isDisabled}
      onClick={handleClick}
      className={clsx(
        'relative inline-flex h-7 w-12 shrink-0 rounded-full transition-colors',
        {
          'bg-primary-500': isOn,
          'bg-gray-200': !isOn,
          'cursor-not-allowed opacity-50': isDisabled,
        },
      )}
    >
      <span
        className={clsx(
          'pointer-events-none absolute top-1 left-1 size-5 rounded-full bg-white shadow transition-transform',
          { 'translate-x-5': isOn, 'translate-x-0': !isOn },
        )}
      />
    </button>
  );
};
