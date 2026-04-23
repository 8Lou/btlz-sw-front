'use client';

import React from 'react';
import { LineChart, Line, ResponsiveContainer, Tooltip } from 'recharts';

interface MiniLineChartProps {
  data: number[];
  metricName?: string;
  color?: string;
  width?: number;
  height?: number;
}

export default function MiniLineChart({
  data,
  metricName = 'Значение',
  color = '#8884d8',
  width = 150,
  height = 50,
}: MiniLineChartProps) {
  const chartData = data.map((value, index) => ({
    index,
    [metricName]: value,
  }));

  return (
    <ResponsiveContainer width={width} height={height}>
      <LineChart data={chartData}>
        <Tooltip
          formatter={(value) =>
            typeof value === 'number' ? value.toLocaleString() : String(value ?? '')
          }
          contentStyle={{
            fontSize: '12px',
            padding: '4px 8px',
            //TODO var(--color-background) белый цвет, нужен рефактор по неймингу всех цветов
            background: 'var(--color-background)',
            border: '1px solid #ddd',
            borderRadius: '4px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            pointerEvents: 'none',
          }}
          wrapperStyle={{
            zIndex: 9999,
            outline: 'none',
          }}
          cursor={{ fill: 'transparent' }}
          allowEscapeViewBox={{ x: true, y: true }}
          isAnimationActive={false}
        />
        <Line type="monotone" dataKey={metricName} stroke={color} strokeWidth={2} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}
