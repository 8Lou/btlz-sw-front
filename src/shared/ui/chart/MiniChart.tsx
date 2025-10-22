'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { BarChart, Bar, LineChart, Line, Tooltip, Cell } from 'recharts';

export enum ChartType {
  BAR = 'bar',
  LINE = 'line'
}

interface ChartDataPoint {
  index: number;
  [key: string]: string | number | boolean;
  date: string;
}

interface TooltipPayload {
  payload: ChartDataPoint;
  value: number;
  name: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayload[];
  label?: string;
}

interface MiniChartProps {
  data: number[];
  dates?: string[];
  metricName?: string;
  color?: string;
  width?: number;
  height?: number;
  type: ChartType;
  secondaryData?: number[];
  secondaryMetricName?: string;
  secondaryColor?: string;
}

export default function MiniChart({ 
  data,
  dates,
  metricName = 'Значение',
  color = '#8884d8',
  width = 150,
  height = 50,
  type,
  secondaryData,
  secondaryMetricName = 'Значение 2',
  secondaryColor = '#ff6b6b'
}: MiniChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [tooltipActive, setTooltipActive] = useState(false);
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });
  const [tooltipData, setTooltipData] = useState<{ 
    value: number; 
    date: string; 
    secondaryValue?: number;
  } | null>(null);
  const [isMouseOverChart, setIsMouseOverChart] = useState(false);

  const hasSecondaryData = secondaryData && secondaryData.length > 0;

  const chartData: ChartDataPoint[] = hasSecondaryData 
    ? data.map((value, index) => {
        const date = dates?.[index] || `${index + 1}.06`;
        return [
          {
            index: index * 2,
            [metricName]: value,
            date: date,
            isSecondary: false
          },
          {
            index: index * 2 + 1,
            [secondaryMetricName!]: secondaryData![index],
            date: date,
            isSecondary: true
          }
        ];
      }).flat()
    : data.map((value, index) => ({
        index,
        [metricName]: value,
        date: dates?.[index] || `${index + 1}.06`
      }));

  const handleGlobalClick = useCallback(() => {
    setTooltipActive(false);
    setHoveredIndex(null);
    setTooltipData(null);
    setIsMouseOverChart(false);
  }, []);

  const handleGlobalScroll = useCallback(() => {
    setTooltipActive(false);
    setHoveredIndex(null);
    setTooltipData(null);
    setIsMouseOverChart(false);
  }, []);

  const handleMouseMove = useCallback((event: MouseEvent) => {
    setTooltipPosition({ x: event.clientX, y: event.clientY });
  }, []);

  const handleMouseLeave = useCallback(() => {
    setTooltipActive(false);
    setHoveredIndex(null);
    setTooltipData(null);
    setIsMouseOverChart(false);
  }, []);

  useEffect(() => {
    if (tooltipActive && isMouseOverChart) {
      document.addEventListener('mousemove', handleMouseMove);
    }

    document.addEventListener('click', handleGlobalClick);
    document.addEventListener('scroll', handleGlobalScroll, true);
    document.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      document.removeEventListener('click', handleGlobalClick);
      document.removeEventListener('scroll', handleGlobalScroll, true);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [tooltipActive, isMouseOverChart, handleGlobalClick, handleGlobalScroll, handleMouseMove, handleMouseLeave]);

  const CustomTooltip: React.FC<CustomTooltipProps> = ({ active, payload }) => {
    if (active && payload && payload.length && tooltipData && tooltipData.value !== undefined) {
      return createPortal(
        <div 
          style={{
            position: 'fixed',
            left: `${tooltipPosition.x + 10}px`,
            top: `${tooltipPosition.y + 50}px`,
            fontSize: '12px',
            padding: '4px 8px',
            background: '#fff',
            border: '1px solid #e0e0e0',
            borderRadius: '4px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            pointerEvents: 'none',
            zIndex: 999999,
            outline: 'none',
            transform: 'translateY(-100%)',
            whiteSpace: 'nowrap',
          }}
          data-testid="custom-tooltip"
        >
          <div style={{
            fontSize: '10px',
            color: '#99A1B7',
            marginBottom: '2px'
          }}>
            {tooltipData.date}
          </div>
          <div style={{
            fontSize: '12px',
            color: '#252F4A'
          }}>
            {tooltipData.value !== undefined ? tooltipData.value.toLocaleString() : '0'} {metricName}
          </div>
          {hasSecondaryData && tooltipData.secondaryValue !== undefined && (
            <div style={{
              fontSize: '12px',
              color: '#252F4A',
              marginTop: '2px'
            }}>
              {tooltipData.secondaryValue !== undefined ? tooltipData.secondaryValue.toLocaleString() : '0'} {secondaryMetricName}
            </div>
          )}
        </div>,
        document.body
      );
    }
    return null;
  };

  const commonTooltipProps = {
    content: <CustomTooltip />,
    cursor: { fill: 'transparent' },
    allowEscapeViewBox: { x: true, y: true },
    isAnimationActive: false,
    active: false,
  };

  if (type === ChartType.BAR) {
    return (
      <div style={{ width, height }}>
        <BarChart
          width={width}
          height={height}
          data={chartData}
          barCategoryGap="10%"
          barGap={hasSecondaryData ? "-50%" : "0%"}
          onMouseEnter={() => {
            setIsMouseOverChart(true);
            setTooltipActive(true);
          }}
          onMouseLeave={() => {
            setIsMouseOverChart(false);
            setTooltipActive(false);
            setHoveredIndex(null);
            setTooltipData(null);
            
            setTimeout(() => {
              setTooltipActive(false);
              setHoveredIndex(null);
              setTooltipData(null);
              setIsMouseOverChart(false);
            }, 100);
          }}
        >
          <Tooltip 
            {...commonTooltipProps}
            active={tooltipActive && hoveredIndex !== null}
          />
          <Bar 
            dataKey={metricName}
            radius={[4, 4, 0, 0]}
            maxBarSize={hasSecondaryData ? 20 : 30}
            isAnimationActive={false}
            onMouseEnter={(_data: unknown, index: number, event: React.MouseEvent) => {
              if (isMouseOverChart) {
                setHoveredIndex(index);
                setTooltipPosition({ x: event.clientX, y: event.clientY });
                
                if (hasSecondaryData) {
                  const dataIndex = Math.floor(index / 2);
                  const isSecondary = index % 2 === 1;
                const primaryValue = isSecondary ? secondaryData![dataIndex] : data[dataIndex];
                const secondaryValue = isSecondary ? data[dataIndex] : secondaryData![dataIndex];
                
                const tooltipDataValue: { 
                  value: number; 
                  date: string; 
                  secondaryValue?: number;
                } = { 
                  value: primaryValue !== undefined ? primaryValue : 0, 
                  date: dates?.[dataIndex] || `${dataIndex + 1}.06`
                };
                
                if (hasSecondaryData && secondaryValue !== undefined) {
                  tooltipDataValue.secondaryValue = secondaryValue;
                }
                  
                  setTooltipData(tooltipDataValue);
                } else {
                  setTooltipData({ 
                    value: data[index] !== undefined ? data[index] : 0, 
                    date: dates?.[index] || `${index + 1}.06` 
                  });
                }
              }
            }}
            onMouseLeave={() => {
              setHoveredIndex(null);
              setTooltipData(null);
            }}
          >
            {chartData.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={hoveredIndex === index ? '#000000' : color}
              />
            ))}
          </Bar>
          {hasSecondaryData && (
            <Bar 
              dataKey={secondaryMetricName}
              radius={[4, 4, 0, 0]}
              maxBarSize={20}
              isAnimationActive={false}
              onMouseEnter={(_data: unknown, index: number, event: React.MouseEvent) => {
                if (isMouseOverChart) {
                  setHoveredIndex(index);
                  setTooltipPosition({ x: event.clientX, y: event.clientY });
                  const tooltipDataValue: { 
                    value: number; 
                    date: string; 
                    secondaryValue?: number;
                  } = { 
                    value: data[index] !== undefined ? data[index] : 0, 
                    date: dates?.[index] || `${index + 1}.06`,
                    secondaryValue: secondaryData![index] !== undefined ? secondaryData![index] : 0
                  };
                  setTooltipData(tooltipDataValue);
                }
              }}
              onMouseLeave={() => {
                setHoveredIndex(null);
                setTooltipData(null);
              }}
            >
              {chartData.map((entry, index) => (
                <Cell 
                  key={`secondary-cell-${index}`} 
                  fill={hoveredIndex === index ? '#000000' : secondaryColor}
                />
              ))}
            </Bar>
          )}
        </BarChart>
      </div>
    );
  }

  return (
    <div style={{ width, height }}>
      <LineChart 
        width={width}
        height={height}
        data={chartData}
        onMouseEnter={() => {
          setIsMouseOverChart(true);
          setTooltipActive(true);
        }}
        onMouseLeave={() => {
          setIsMouseOverChart(false);
          setTooltipActive(false);
          setHoveredIndex(null);
          setTooltipData(null);
          
          setTimeout(() => {
            setTooltipActive(false);
            setHoveredIndex(null);
            setTooltipData(null);
            setIsMouseOverChart(false);
          }, 100);
        }}
      >
        <Tooltip 
          {...commonTooltipProps}
          active={tooltipActive && hoveredIndex !== null}
        />
        <Line 
          type="monotone" 
          dataKey={metricName}
          stroke={color} 
          strokeWidth={2}
          dot={false}
          isAnimationActive={false}
          activeDot={{ 
            fill: '#000000',
            strokeWidth: 2,
            r: 4
          }}
          onMouseEnter={() => {
            if (isMouseOverChart) {
              setHoveredIndex(0);
              const tooltipDataValue: { 
                value: number; 
                date: string; 
                secondaryValue?: number;
              } = { 
                value: data[0], 
                date: dates?.[0] || '1.06'
              };
              
              if (hasSecondaryData && secondaryData![0] !== undefined) {
                tooltipDataValue.secondaryValue = secondaryData![0];
              }
              
              setTooltipData(tooltipDataValue);
            }
          }}
          onMouseLeave={() => {
            setHoveredIndex(null);
            setTooltipData(null);
          }}
        />
        {hasSecondaryData && (
          <Line 
            type="monotone" 
            dataKey={secondaryMetricName}
            stroke={secondaryColor} 
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
            activeDot={{ 
              fill: '#000000',
              strokeWidth: 2,
              r: 4
            }}
            onMouseEnter={() => {
              if (isMouseOverChart) {
                setHoveredIndex(0);
                const tooltipDataValue: { 
                  value: number; 
                  date: string; 
                  secondaryValue?: number;
                } = { 
                  value: data[0], 
                  date: dates?.[0] || '1.06',
                  secondaryValue: secondaryData![0]
                };
                setTooltipData(tooltipDataValue);
              }
            }}
            onMouseLeave={() => {
              setHoveredIndex(null);
              setTooltipData(null);
            }}
          />
        )}
      </LineChart>
    </div>
  );
}
