'use client';

import React, { useState } from 'react';
import { BarChart, Bar, LineChart, Line, ResponsiveContainer, Tooltip, Cell } from 'recharts';

export enum ChartType {
  BAR = 'bar',
  LINE = 'line'
}

interface MiniChartProps {
  data: number[];
  metricName?: string;
  color?: string;
  width?: number;
  height?: number;
  type: ChartType;
}

export default function MiniChart({ 
  data,
  metricName = 'Значение',
  color = '#8884d8',
  width = 150,
  height = 50,
  type
}: MiniChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const chartData = data.map((value, index) => ({
    index,
    [metricName]: value
  }));

  const commonTooltipProps = {
    formatter: (value: number) => value.toLocaleString(),
    contentStyle: {
      fontSize: '12px',
      padding: '4px 8px',
      background: '#fff',
      border: '1px solid #ddd',
      borderRadius: '4px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
      pointerEvents: 'none' as const,
    },
    wrapperStyle: {
      zIndex: 9999,
      outline: 'none',
    },
    cursor: { fill: 'transparent' },
    allowEscapeViewBox: { x: true, y: true },
    isAnimationActive: false,
  };

  if (type === ChartType.BAR) {
    return (
      <ResponsiveContainer width={width} height={height}>
        <BarChart 
          data={chartData}
          onMouseLeave={() => setHoveredIndex(null)}
        >
          <Tooltip {...commonTooltipProps} />
          <Bar 
            dataKey={metricName}
            radius={[4, 4, 0, 0]}
            onMouseEnter={(_data: unknown, index: number) => {
              setHoveredIndex(index);
            }}
          >
            {chartData.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={hoveredIndex === index ? '#000000' : color}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    );
  }

  return (
    <ResponsiveContainer width={width} height={height}>
      <LineChart data={chartData}>
        <Tooltip {...commonTooltipProps} />
        <Line 
          type="monotone" 
          dataKey={metricName}
          stroke={color} 
          strokeWidth={2}
          dot={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
