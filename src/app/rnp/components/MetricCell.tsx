import React from 'react';

interface MetricCellProps {
  value: string;
  isGray?: boolean;
  className?: string;
}

export const MetricCell: React.FC<MetricCellProps> = ({
  value,
  isGray = false,
  className = '',
}) => {
  return (
    <div
      className={`w-[119px] h-[29.5px] p-1 flex items-center justify-center ${
        isGray ? 'bg-gray-200' : ''
      } ${className}`}
    >
      <div className="text-sm text-gray-800">{value}</div>
    </div>
  );
};
