import React from 'react';
import InfoTooltip from '@/shared/ui/tooltip/InfoTooltip';
import InformationCircleContainedIcon from '@/icons/InformationCircleContainedIcon';

interface DateColumnProps {
  date: string;
  headerBg: string;
  values: [string, string][];
  isLast?: boolean;
}

export const DateColumn: React.FC<DateColumnProps> = ({
  date,
  headerBg,
  values,
  isLast = false,
}) => {
  return (
    <div>
      <div
        className={`sticky top-0 z-30 w-[120px] px-4 py-[11.5px] flex gap-1 items-center font-medium text-xs border-b ${!isLast ? 'border-r' : ''} border-gray-600 text-gray-700 shadow-sm`}
        style={{ backgroundColor: headerBg }}
      >
        {date}
        <InfoTooltip text="Доп. информация" position="top">
          <InformationCircleContainedIcon width={12} height={12} color={'var(--color-gray-500)'} />
        </InfoTooltip>
      </div>
      <div className={`text-sm text-gray-800 ${!isLast ? 'border-r' : ''} border-gray-600`}>
        {values.map((valuePair, index) => (
          <div
            key={index}
            className={`flex ${index !== values.length - 1 ? 'border-b' : ''} border-gray-600`}
          >
            <div className="text-center">
              <div className="bg-success-light w-[119px] h-[29.5px] p-1 border-b border-gray-300 flex items-center justify-center">
                <div className="text-sm text-gray-800">{valuePair[0]}</div>
              </div>
              <div className="bg-danger-light w-[119px] h-[29.5px] p-1 border-gray-300 flex items-center justify-center">
                <div className="text-sm text-gray-800">{valuePair[1]}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
