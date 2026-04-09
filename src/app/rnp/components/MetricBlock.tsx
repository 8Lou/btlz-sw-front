import React from 'react';

interface MetricData {
  title: string;
  labels: [string, string];
  values: [string, string];
}

interface MetricBlockProps {
  header: string;
  metrics: MetricData[];
}

export const MetricBlock: React.FC<MetricBlockProps> = ({ header, metrics }) => {
  return (
    <div>
      <div className="sticky top-0 z-30 w-[120px] px-4 py-[11.5px] flex gap-1 items-center font-medium text-xs text-gray-900 bg-gray-200 border-b border-r border-gray-600 shadow-sm">
        {header}
      </div>
      <div className="text-sm text-gray-800 border-r border-gray-600">
        {metrics.map((metric, index) => (
          <div
            key={index}
            className={`flex ${index !== metrics.length - 1 ? 'border-b' : ''} border-gray-600`}
          >
            <div className="text-center">
              <div className="w-[119px] h-[29.5px] p-1 border-b border-gray-300 flex items-center justify-center">
                <div className="text-sm text-gray-800">{metric.values[0]}</div>
              </div>
              <div className="bg-gray-200 w-[119px] h-[29.5px] p-1 border-gray-300 flex items-center justify-center">
                <div className="text-sm text-gray-800">{metric.values[1]}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
