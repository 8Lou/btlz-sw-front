'use client';

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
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

const MiniChart = React.memo(function MiniChart({ 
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
  const rafRef = useRef<number | null>(null);
  const lastIdxRef = useRef<number | null>(null);
  const lastPositionRef = useRef<{ x: number; y: number } | null>(null);

  const hasSecondaryData = secondaryData && secondaryData.length > 0;

  const chartData: ChartDataPoint[] = useMemo(() => {
    if (hasSecondaryData) {
      const result: ChartDataPoint[] = [];
      const len = Math.min(data.length, secondaryData!.length);
      for (let i = 0; i < len; i++) {
        const date = dates?.[i] ?? '';
        result.push({
          index: i * 2,
          [metricName]: data[i],
          date: date,
          isSecondary: false
        });
        result.push({
          index: i * 2 + 1,
          [secondaryMetricName!]: secondaryData![i],
          date: date,
          isSecondary: true
        });
      }
      return result;
    }
    return data.map((value, index) => ({
      index,
      [metricName]: value,
      date: dates?.[index] ?? ''
    }));
  }, [data, secondaryData, dates, metricName, secondaryMetricName, hasSecondaryData]);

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
    if (type === ChartType.BAR && tooltipActive && isMouseOverChart) {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
      rafRef.current = requestAnimationFrame(() => {
        setTooltipPosition({ x: event.clientX, y: event.clientY });
        rafRef.current = null;
      });
    }
  }, [type, tooltipActive, isMouseOverChart]);

  const handleMouseLeave = useCallback(() => {
    setTooltipActive(false);
    setHoveredIndex(null);
    setTooltipData(null);
    setIsMouseOverChart(false);
  }, []);

  useEffect(() => {
    if (type === ChartType.BAR && tooltipActive && isMouseOverChart) {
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
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [type, tooltipActive, isMouseOverChart, handleGlobalClick, handleGlobalScroll, handleMouseMove, handleMouseLeave]);

  const tooltipContainerStyle = useMemo(() => ({
    position: 'fixed' as const,
    fontSize: '12px',
    padding: '4px 8px',
    background: '#fff',
    border: '1px solid #e0e0e0',
    borderRadius: '4px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
    pointerEvents: 'none' as const,
    zIndex: 999999,
    outline: 'none' as const,
    transform: 'translateY(-100%)',
    whiteSpace: 'nowrap' as const,
  }), []);

  const tooltipDateStyle = useMemo(() => ({
    fontSize: '10px',
    color: '#99A1B7',
    marginBottom: '2px'
  }), []);

  const tooltipValueStyle = useMemo(() => ({
    fontSize: '12px',
    color: '#252F4A'
  }), []);

  const tooltipSecondaryValueStyle = useMemo(() => ({
    fontSize: '12px',
    color: '#252F4A',
    marginTop: '2px'
  }), []);

  const CustomTooltip: React.FC<CustomTooltipProps> = ({ active, payload }) => {
    if (active && payload && payload.length && tooltipData && tooltipData.value !== undefined) {
      return createPortal(
        <div 
          style={{
            ...tooltipContainerStyle,
            left: `${tooltipPosition.x + 10}px`,
            top: `${tooltipPosition.y + 50}px`,
          }}
          data-testid="custom-tooltip"
        >
          <div style={tooltipDateStyle}>
            {tooltipData.date}
          </div>
          <div style={tooltipValueStyle}>
            {tooltipData.value !== undefined ? Math.round(tooltipData.value).toLocaleString() : '0'} {metricName}
          </div>
          {hasSecondaryData && tooltipData.secondaryValue !== undefined && (
            <div style={tooltipSecondaryValueStyle}>
              {tooltipData.secondaryValue !== undefined ? Math.round(tooltipData.secondaryValue).toLocaleString() : '0'} {secondaryMetricName}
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
      <div style={{ width, height, outline: 'none' }} onMouseDown={(e) => e.preventDefault()}>
        <BarChart
          width={width}
          height={height}
          data={chartData}
          style={{ outline: 'none' }}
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
                  date: dates?.[dataIndex] ?? ''
                };
                
                if (hasSecondaryData && secondaryValue !== undefined) {
                  tooltipDataValue.secondaryValue = secondaryValue;
                }
                  
                  setTooltipData(tooltipDataValue);
                } else {
                  setTooltipData({ 
                    value: data[index] !== undefined ? data[index] : 0, 
                    date: dates?.[index] ?? ''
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
                  const dataIndex = Math.floor(index / 2);
                  const tooltipDataValue: { 
                    value: number; 
                    date: string; 
                    secondaryValue?: number;
                  } = { 
                    value: data[dataIndex] !== undefined ? data[dataIndex] : 0, 
                    date: dates?.[dataIndex] ?? '',
                    secondaryValue: secondaryData![dataIndex] !== undefined ? secondaryData![dataIndex] : 0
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
    <div style={{ width, height, outline: 'none' }} onMouseDown={(e) => e.preventDefault()}>
      <LineChart 
        width={width}
        height={height}
        data={chartData}
        style={{ outline: 'none' }}
        onMouseMove={(state: unknown, e?: React.SyntheticEvent) => {
          if (!isMouseOverChart) return;
          const stateObj = state as { activeTooltipIndex?: number | string } | null;
          const activeIdx = stateObj?.activeTooltipIndex;
          const idx = activeIdx != null ? (typeof activeIdx === 'number' ? activeIdx : parseInt(String(activeIdx), 10)) : null;
          if (idx === null || isNaN(idx) || idx < 0) return;
          
          const mouseEvent = e?.nativeEvent as MouseEvent | undefined;
          const newPosition = mouseEvent && typeof mouseEvent.clientX === 'number' && typeof mouseEvent.clientY === 'number'
            ? { x: mouseEvent.clientX, y: mouseEvent.clientY } 
            : null;
          
          const idxChanged = lastIdxRef.current !== idx;
          const positionChanged = newPosition && (
            !lastPositionRef.current || 
            lastPositionRef.current.x !== newPosition.x || 
            lastPositionRef.current.y !== newPosition.y
          );
          
          if (!idxChanged && !positionChanged) return;
          
          if (rafRef.current !== null) {
            cancelAnimationFrame(rafRef.current);
          }
          
          rafRef.current = requestAnimationFrame(() => {
            if (idxChanged) {
              lastIdxRef.current = idx;
              setHoveredIndex(idx);
              const tooltipDataValue: { 
                value: number; 
                date: string; 
                secondaryValue?: number;
              } = { 
                value: data[idx] !== undefined ? data[idx] : 0, 
                date: dates?.[idx] ?? ''
              };
              if (hasSecondaryData && secondaryData![idx] !== undefined) {
                tooltipDataValue.secondaryValue = secondaryData![idx];
              }
              setTooltipData(tooltipDataValue);
            }
            
            if (newPosition && positionChanged) {
              lastPositionRef.current = newPosition;
              setTooltipPosition(newPosition);
            }
            
            rafRef.current = null;
          });
        }}
        onMouseEnter={() => {
          setIsMouseOverChart(true);
          setTooltipActive(true);
          lastIdxRef.current = null;
          lastPositionRef.current = null;
        }}
        onMouseLeave={() => {
          setIsMouseOverChart(false);
          setTooltipActive(false);
          setHoveredIndex(null);
          setTooltipData(null);
          lastIdxRef.current = null;
          lastPositionRef.current = null;
          if (rafRef.current !== null) {
            cancelAnimationFrame(rafRef.current);
            rafRef.current = null;
          }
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
                date: dates?.[0] ?? ''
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
                  date: dates?.[0] ?? '',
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
});

export default MiniChart;
