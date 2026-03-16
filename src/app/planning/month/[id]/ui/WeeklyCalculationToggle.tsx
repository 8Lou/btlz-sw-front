'use client';

import Checkbox from '@/shared/ui/checkbox/Checkbox';

interface WeeklyCalculationToggleProps {
  checked: boolean;
  onToggle: (checked: boolean) => void;
  onClick: () => void;
}

export default function WeeklyCalculationToggle({
  checked,
  onToggle,
  onClick,
}: WeeklyCalculationToggleProps) {
  return (
    <div className="flex items-center gap-2 cursor-pointer select-none ml-72">
      <Checkbox className="border-primary-500" size="md" checked={checked} onChange={onToggle} />
      <span className="text-sm text-text-primary" onClick={onClick}>
        Понедельный расчёт плана
      </span>
    </div>
  );
}
