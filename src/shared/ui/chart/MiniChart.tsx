'use client';

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { BarChart, Bar, LineChart, Line, Tooltip, Cell, YAxis } from 'recharts';

export enum ChartType {
  BAR = 'bar',
  LINE = 'line'
}

interface ChartDataPoint {
  index: number;
  [key: string]: string | number | boolean | undefined;
  date: string;
  originalValue?: number;
  isSecondary?: boolean;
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
  width = 155,
  height = 58,
  type,
  secondaryData,
  secondaryMetricName = 'Значение 2',
  secondaryColor = '#ff6b6b'
}: MiniChartProps) {
  const chartHeight = 58;
  const effectiveColor = color || '#8884d8';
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
  const tooltipTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isMouseOverChartRef = useRef(false);

  const hasSecondaryData = Boolean(secondaryData && secondaryData.length > 0);

  const getMinBarValue = useCallback((values: number[]): number => {
    const nonZeroValues = values.filter(v => v > 0);
    if (nonZeroValues.length === 0) {
      return 1;
    }
    const maxValue = Math.max(...nonZeroValues);
    if (maxValue === 0 || !isFinite(maxValue)) {
      return 1;
    }
    return Math.max(maxValue * 0.02, 1);
  }, []);

  const chartDataResult = useMemo(() => {
    if (type === ChartType.BAR) {
      if (data.length === 0) {
        return { chartData: [], yAxisDomain: undefined };
      }
      const allValues = [...data, ...(secondaryData || [])];
      const minBarValue = getMinBarValue(allValues);
      const allOriginalValuesAreZero = data.every(v => v === 0) && (!secondaryData || secondaryData.every(v => v === 0));
      
      if (hasSecondaryData) {
        const result: ChartDataPoint[] = [];
        const len = Math.min(data.length, secondaryData!.length);
        for (let i = 0; i < len; i++) {
          const date = dates?.[i] ?? '';
          const primaryValue = data[i] === 0 ? minBarValue : data[i];
          const secondaryValue = secondaryData![i] === 0 ? minBarValue : secondaryData![i];
          result.push({
            index: i * 2,
            [metricName]: primaryValue,
            date: date,
            isSecondary: false,
            originalValue: data[i]
          });
          result.push({
            index: i * 2 + 1,
            [secondaryMetricName!]: secondaryValue,
            date: date,
            isSecondary: true,
            originalValue: secondaryData![i]
          });
        }
        const valuesInChart = result.map(d => {
          const val = d[metricName] || d[secondaryMetricName!];
          return typeof val === 'number' ? val : 0;
        });
        const maxValue = valuesInChart.length > 0 ? Math.max(...valuesInChart) : 0;
        const hasZeroValues = data.some(v => v === 0) || (secondaryData && secondaryData.some(v => v === 0));
        const domain = (allOriginalValuesAreZero && minBarValue > 0) || (hasZeroValues && maxValue === minBarValue && minBarValue > 0)
          ? [0, Math.max(minBarValue * (chartHeight / 2), maxValue * 1.1)] 
          : undefined;
        
        
        return { chartData: result, yAxisDomain: domain };
      }
      const result = data.map((value, index) => {
        const safeValue = Math.max(value, 0);
        return {
          index,
          [metricName]: safeValue === 0 ? minBarValue : safeValue,
          date: dates?.[index] ?? '',
          originalValue: value
        };
      });
      const valuesInChart = result.map(d => {
        const val = d[metricName];
        return typeof val === 'number' ? val : 0;
      });
      const maxValue = valuesInChart.length > 0 ? Math.max(...valuesInChart) : 0;
      const hasZeroValues = data.some(v => v === 0);
      const domain = (allOriginalValuesAreZero && minBarValue > 0) || (hasZeroValues && maxValue === minBarValue && minBarValue > 0)
        ? [0, Math.max(minBarValue * (chartHeight / 2), maxValue * 1.1)] 
        : undefined;
      
      
      return { chartData: result, yAxisDomain: domain };
    }
    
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
  }, [data, secondaryData, dates, metricName, secondaryMetricName, hasSecondaryData, type, getMinBarValue]);

  const chartDataForBar = type === ChartType.BAR && 'chartData' in chartDataResult
    ? (chartDataResult as { chartData: ChartDataPoint[]; yAxisDomain?: [number, number] | undefined })
    : null;
  const chartDataForLine = type === ChartType.LINE
    ? (Array.isArray(chartDataResult) ? chartDataResult : (chartDataResult as { chartData: ChartDataPoint[] }).chartData) as ChartDataPoint[]
    : null;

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
    if (type === ChartType.BAR) {
      const target = event.target as Node;
      const chartElement = document.querySelector(`[data-chart-container="${metricName}"]`);
      const isOverChart = chartElement && chartElement.contains(target);
      
      if (!isOverChart || !isMouseOverChartRef.current) {
        if (tooltipActive) {
          setTooltipActive(false);
          setHoveredIndex(null);
          setTooltipData(null);
          isMouseOverChartRef.current = false;
          setIsMouseOverChart(false);
        }
        return;
      }
      
      if (tooltipActive && isMouseOverChartRef.current && isOverChart) {
        if (rafRef.current !== null) {
          cancelAnimationFrame(rafRef.current);
        }
        rafRef.current = requestAnimationFrame(() => {
          if (isMouseOverChartRef.current && tooltipActive) {
            setTooltipPosition({ x: event.clientX, y: event.clientY });
          } else {
            setTooltipActive(false);
            setHoveredIndex(null);
            setTooltipData(null);
          }
          rafRef.current = null;
        });
      }
    }
  }, [type, tooltipActive, metricName]);

  const handleMouseLeave = useCallback(() => {
    setTooltipActive(false);
    setHoveredIndex(null);
    setTooltipData(null);
    setIsMouseOverChart(false);
  }, []);

  useEffect(() => {
    if (type === ChartType.BAR) {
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
        rafRef.current = null;
      }
      if (tooltipTimeoutRef.current) {
        clearTimeout(tooltipTimeoutRef.current);
        tooltipTimeoutRef.current = null;
      }
    };
  }, [type, handleGlobalClick, handleGlobalScroll, handleMouseMove, handleMouseLeave]);

  const tooltipContainerStyle = useMemo(() => ({
    position: 'fixed' as const,
    fontSize: '10px',
    padding: '8px',
    background: '#fff',
    borderRadius: '8px',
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

  const CustomTooltip: React.FC<CustomTooltipProps> = ({ active, payload }) => {
    if (!isMouseOverChart || !tooltipActive) {
      return null;
    }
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
            {metricName} {tooltipData.value !== undefined ? Math.round(tooltipData.value).toLocaleString() : '0'}
          </div>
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

  if (type === ChartType.BAR && chartDataForBar) {
    const finalChartData: ChartDataPoint[] = chartDataForBar.chartData;
    const finalYAxisDomain: [number, number] | undefined = chartDataForBar.yAxisDomain;
    
    if (finalChartData.length === 0) {
      return null;
    }
    
    return (
      <div 
        style={{ width, height: chartHeight, outline: 'none' }} 
        onMouseDown={(e) => e.preventDefault()}
        data-chart-container={metricName}
      >
        <BarChart
          width={width}
          height={chartHeight}
          data={finalChartData}
          style={{ outline: 'none' }}
          margin={{ top: 4, right: 4, bottom: 2, left: 4 }}
          barCategoryGap="10%"
          barGap={hasSecondaryData ? "-50%" : "0%"}
          onMouseEnter={() => {
            if (tooltipTimeoutRef.current) {
              clearTimeout(tooltipTimeoutRef.current);
              tooltipTimeoutRef.current = null;
            }
            isMouseOverChartRef.current = true;
            setIsMouseOverChart(true);
            setTooltipActive(true);
          }}
          onMouseLeave={() => {
            isMouseOverChartRef.current = false;
            setIsMouseOverChart(false);
            setTooltipActive(false);
            setHoveredIndex(null);
            setTooltipData(null);
            if (tooltipTimeoutRef.current) {
              clearTimeout(tooltipTimeoutRef.current);
              tooltipTimeoutRef.current = null;
            }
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
          {finalYAxisDomain && <YAxis domain={finalYAxisDomain} hide allowDataOverflow allowDecimals={false} />}
          <Bar 
            dataKey={metricName}
            radius={[0, 0, 0, 0]}
            maxBarSize={hasSecondaryData ? 20 : 30}
            isAnimationActive={false}
            onMouseEnter={(_data: unknown, index: number, event: React.MouseEvent) => {
              if (!isMouseOverChart) {
                setIsMouseOverChart(true);
                setTooltipActive(true);
              }
              setHoveredIndex(index);
              setTooltipPosition({ x: event.clientX, y: event.clientY });
                
                if (hasSecondaryData) {
                  const dataIndex = Math.floor(index / 2);
                  const isSecondary = index % 2 === 1;
                  const entry = finalChartData[index];
                  const primaryValue = entry?.originalValue !== undefined ? entry.originalValue : (isSecondary ? secondaryData![dataIndex] : data[dataIndex]);
                  const secondaryEntry = finalChartData[isSecondary ? index - 1 : index + 1];
                  const secondaryValue = secondaryEntry?.originalValue !== undefined ? secondaryEntry.originalValue : (isSecondary ? data[dataIndex] : secondaryData![dataIndex]);
                  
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
                  const entry = finalChartData[index];
                  const originalValue = entry?.originalValue !== undefined ? entry.originalValue : data[index];
                  setTooltipData({ 
                    value: originalValue !== undefined ? originalValue : 0, 
                    date: dates?.[index] ?? ''
                  });
                }
            }}
            onMouseLeave={() => {
              setHoveredIndex(null);
              setTooltipData(null);
            }}
          >
            {finalChartData.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={hoveredIndex === index ? '#000000' : effectiveColor}
              />
            ))}
          </Bar>
          {hasSecondaryData && (
            <Bar 
              dataKey={secondaryMetricName}
              radius={[0, 0, 0, 0]}
              maxBarSize={20}
              isAnimationActive={false}
              onMouseEnter={(_data: unknown, index: number, event: React.MouseEvent) => {
                if (isMouseOverChart) {
                  setHoveredIndex(index);
                  setTooltipPosition({ x: event.clientX, y: event.clientY });
                  const dataIndex = Math.floor(index / 2);
                  const primaryEntryIndex = index % 2 === 0 ? index : index - 1;
                  const secondaryEntryIndex = index % 2 === 1 ? index : index + 1;
                  const primaryEntry = finalChartData[primaryEntryIndex];
                  const secondaryEntry = finalChartData[secondaryEntryIndex];
                  const tooltipDataValue: { 
                    value: number; 
                    date: string; 
                    secondaryValue?: number;
                  } = { 
                    value: primaryEntry?.originalValue !== undefined ? primaryEntry.originalValue : (data[dataIndex] !== undefined ? data[dataIndex] : 0), 
                    date: dates?.[dataIndex] ?? '',
                    secondaryValue: secondaryEntry?.originalValue !== undefined ? secondaryEntry.originalValue : (secondaryData![dataIndex] !== undefined ? secondaryData![dataIndex] : 0)
                  };
                  setTooltipData(tooltipDataValue);
                }
              }}
              onMouseLeave={() => {
                setHoveredIndex(null);
                setTooltipData(null);
              }}
            >
              {finalChartData.map((entry, index) => (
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

  if (type === ChartType.LINE && chartDataForLine) {
    return (
      <div style={{ width, height, outline: 'none' }} onMouseDown={(e) => e.preventDefault()}>
        <LineChart 
          width={width}
          height={chartHeight}
          data={chartDataForLine}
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
          if (tooltipTimeoutRef.current) {
            clearTimeout(tooltipTimeoutRef.current);
            tooltipTimeoutRef.current = null;
          }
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
  }

  return null;
});

export default MiniChart;
