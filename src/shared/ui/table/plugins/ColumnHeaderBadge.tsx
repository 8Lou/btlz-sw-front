import clsx from 'clsx';
import InfoTooltip from '@/shared/ui/tooltip/InfoTooltip';

interface ColumnHeaderBadgeProps {
  color: string;
  value: string | number;
  title?: string;
  tooltipText?: string;
  className?: string;
}

export const ColumnHeaderBadge = ({
  color,
  value,
  title,
  tooltipText,
  className,
}: ColumnHeaderBadgeProps) => {
  const resolvedTooltip = tooltipText ?? title ?? '';

  return (
    <div
      data-stop-parent-tooltip
      className={clsx(
        'absolute left-1/2 -top-20 z-40 h-9 w-19 -translate-x-1/2 rounded-md border bg-white',
        className,
      )}
      style={{ borderColor: color, color }}
    >
      <InfoTooltip
        text={resolvedTooltip}
        textWrap
        parentClassName="has-tooltip-indicator w-full h-full flex items-center justify-center"
      >
        <div className="cursor-pointer flex flex-col items-center justify-center text-xs font-medium">
          <span>{title}</span>
          <span className="text-sm -mt-0.5">{value}</span>
        </div>
      </InfoTooltip>
    </div>
  );
}
