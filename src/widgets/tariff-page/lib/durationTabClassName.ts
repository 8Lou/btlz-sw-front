import clsx from 'clsx';

interface DurationTabClassParams {
  selected: boolean;
  enabled: boolean;
  readOnly: boolean;
}

export function durationTabClassName({
  selected,
  enabled,
  readOnly,
}: DurationTabClassParams): string {
  return clsx(
    'inline-flex h-9 items-center gap-2 rounded-lg px-4 text-sm transition-all duration-150',
    {
      'bg-primary-500 text-white': selected && enabled,
      'cursor-pointer bg-transparent text-gray-700 hover:bg-primary-light hover:text-primary-500':
        !selected && enabled && !readOnly,
      'cursor-default bg-transparent text-gray-700': readOnly && !selected && enabled,
      'cursor-not-allowed bg-transparent text-gray-400 opacity-60': !enabled,
    },
  );
}
