'use client';

import React, { useState } from 'react';
import { BarChart, Bar, ResponsiveContainer, Tooltip, Cell } from 'recharts';

interface MiniBarChartProps {
  data: number[];
  metricName?: string;
  color?: string;
  width?: number;
  height?: number;
}

export default function MiniBarChart({ 
  data,
  metricName = 'Значение',
  color = '#8884d8',
  width = 150,
  height = 50 
}: MiniBarChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const chartData = data.map((value, index) => ({
    index,
    [metricName]: value
  }));

  return (
    <ResponsiveContainer width={width} height={height}>
      <BarChart 
        data={chartData}
        onMouseLeave={() => setHoveredIndex(null)}
      >
        <Tooltip 
          formatter={(value: number) => value.toLocaleString()}
          contentStyle={{
            fontSize: '12px',
            padding: '4px 8px',
            background: '#fff',
            border: '1px solid #ddd',
            borderRadius: '4px'
          }}
          cursor={{ fill: 'transparent' }}
        />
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

