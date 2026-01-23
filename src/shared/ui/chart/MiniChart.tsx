'use client';

import React, { useState, useCallback, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { BarChart, Bar, LineChart, Line, Tooltip, Cell, YAxis } from 'recharts';
import { ChartValueType } from '@/app/rnp/types';
import { formatNumber, formatPercent } from '@/utils/format';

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
  coordinate?: {
    x?: number;
    y?: number;
  };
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
  valueType?: ChartValueType;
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
  secondaryColor = '#ff6b6b',
  valueType = ChartValueType.DEFAULT
}: MiniChartProps) {
  const chartHeight = height;
  const effectiveColor = color || '#8884d8';
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [barHoveredIndex, setBarHoveredIndex] = useState<number | null>(null);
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
  const chartContainerRef = useRef<HTMLDivElement | null>(null);

  const hasSecondaryData = Boolean(secondaryData && secondaryData.length > 0);

  const MIN_BAR_VALUE_RATIO = 0.02;
  const MIN_BAR_HEIGHT_PX = 2;
  const DOMAIN_PADDING_FOR_SAME_VALUES = 0.1;
  const MIN_DOMAIN_PADDING = 1;

  const getMinBarValue = useCallback((
    values: number[], 
    maxValue: number, 
    maxOriginalValue: number, 
    minOriginalValue: number
  ): number => {
    const nonZeroValues = values.filter(v => v > 0);
    if (nonZeroValues.length === 0) {
      return 1;
    }
    if (maxValue === 0 || !isFinite(maxValue)) {
      return 1;
    }

    const percentageBased = maxValue * MIN_BAR_VALUE_RATIO;
    
    const hasNegativeValues = minOriginalValue < 0;
    const hasPositiveValues = maxOriginalValue > 0;
    let expectedDomainMax: number;
    
    if (hasNegativeValues || hasPositiveValues) {
      const range = maxOriginalValue - minOriginalValue;
      const padding = range * 0.1 || 1;
      expectedDomainMax = hasPositiveValues ? maxOriginalValue + padding : 0;
    } else {
      const padding = maxOriginalValue > 0 ? maxOriginalValue * 0.1 : 1;
      expectedDomainMax = maxOriginalValue + padding;
    }
    
    const pixelBased = (MIN_BAR_HEIGHT_PX / chartHeight) * expectedDomainMax;
    
    const minValue = Math.min(percentageBased, pixelBased);
    
    if (maxValue < 10) {
      return Math.max(maxValue * 0.005, minValue);
    }
    
    return Math.max(minValue, maxValue * 0.001);
  }, [chartHeight]);

  const getLineChartDomain = useCallback((values: number[]): [number, number] | undefined => {
    if (values.length === 0) {
      return undefined;
    }
    
    let minValue = Infinity;
    let maxValue = -Infinity;
    let hasValidValue = false;
    
    for (const value of values) {
      if (typeof value === 'number' && isFinite(value)) {
        hasValidValue = true;
        minValue = Math.min(minValue, value);
        maxValue = Math.max(maxValue, value);
      }
    }
    
    if (!hasValidValue) {
      return undefined;
    }
    
    if (minValue === maxValue) {
      const padding = Math.abs(minValue) * DOMAIN_PADDING_FOR_SAME_VALUES || MIN_DOMAIN_PADDING;
      return [minValue - padding, maxValue + padding];
    }
    
    const range = maxValue - minValue;
    const padding = range * 0.05;
    return [minValue - padding, maxValue + padding];
  }, []);

  const getBarChartDomain = useCallback((
    allOriginalValuesAreZero: boolean,
    hasZeroValues: boolean,
    maxValue: number,
    minBarValue: number,
    maxOriginalValue: number,
    minOriginalValue: number
  ): [number, number] | undefined => {
    if (allOriginalValuesAreZero) {
      const maxDomainValue = minBarValue * 50;
      return [0, maxDomainValue];
    }
    
    const hasNegativeValues = minOriginalValue < 0;
    const hasPositiveValues = maxOriginalValue > 0;
    
    if (hasNegativeValues || hasPositiveValues) {
      const range = maxOriginalValue - minOriginalValue;
      const padding = range * 0.1 || 1;
      const minDomainValue = hasNegativeValues ? minOriginalValue : 0;
      let maxDomainValue = hasPositiveValues ? maxOriginalValue + padding : 0;
      
      if (!hasPositiveValues && hasZeroValues && maxDomainValue < minBarValue) {
        maxDomainValue = minBarValue + (minBarValue * 0.1);
      }
      
      return [minDomainValue, maxDomainValue];
    }
    
    const padding = maxOriginalValue > 0 ? maxOriginalValue * 0.1 : 1;
    const maxDomainValue = maxOriginalValue + padding;
    return [0, maxDomainValue];
  }, []);

  const createBarChartDataWithSecondary = useCallback((
    data: number[],
    secondaryData: number[],
    dates: string[] | undefined,
    metricName: string,
    secondaryMetricName: string,
    minBarValue: number
  ): ChartDataPoint[] => {
    const result: ChartDataPoint[] = [];
    const len = Math.min(data.length, secondaryData.length);
    
    for (let i = 0; i < len; i++) {
      const date = dates?.[i] ?? '';
      const primaryValue = data[i] === 0 ? minBarValue : data[i];
      const secondaryValue = secondaryData[i] === 0 ? minBarValue : secondaryData[i];
      
      result.push({
        index: i * 2,
        [metricName]: primaryValue,
        date: date,
        isSecondary: false,
        originalValue: data[i]
      });
      result.push({
        index: i * 2 + 1,
        [secondaryMetricName]: secondaryValue,
        date: date,
        isSecondary: true,
        originalValue: secondaryData[i]
      });
    }
    
    return result;
  }, []);

  const createBarChartData = useCallback((
    data: number[],
    dates: string[] | undefined,
    metricName: string,
    minBarValue: number
  ): ChartDataPoint[] => {
    return data.map((value, index) => {   
      const chartValue = value === 0 ? minBarValue : value;
      return {
        index,
        [metricName]: chartValue,
        date: dates?.[index] ?? '',
        originalValue: value
      };
    });
  }, []);

  const getMaxValueFromChartData = useCallback((chartData: ChartDataPoint[], metricName: string, secondaryMetricName?: string): number => {
    if (chartData.length === 0) {
      return 0;
    }
    
    let maxValue = -Infinity;
    for (const d of chartData) {
      const val = d[metricName] || (secondaryMetricName ? d[secondaryMetricName] : undefined);
      if (typeof val === 'number' && val > maxValue) {
        maxValue = val;
      }
    }
    
    return maxValue === -Infinity ? 0 : maxValue;
  }, []);

  const createLineChartDataWithSecondary = useCallback((
    data: number[],
    secondaryData: number[],
    dates: string[] | undefined,
    metricName: string,
    secondaryMetricName: string
  ): ChartDataPoint[] => {
    const result: ChartDataPoint[] = [];
    const len = Math.min(data.length, secondaryData.length);
    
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
        [secondaryMetricName]: secondaryData[i],
        date: date,
        isSecondary: true
      });
    }
    
    return result;
  }, []);

  const createLineChartData = useCallback((
    data: number[],
    dates: string[] | undefined,
    metricName: string
  ): ChartDataPoint[] => {
    return data.map((value, index) => ({
      index,
      [metricName]: value,
      date: dates?.[index] ?? ''
    }));
  }, []);

  const chartDataResult = useMemo(() => {
    if (type === ChartType.BAR) {
      if (data.length === 0) {
        return { chartData: [], yAxisDomain: undefined };
      }
      
      const allValues = [...data, ...(secondaryData || [])];
      const validValues = allValues.filter(v => typeof v === 'number' && isFinite(v));
      const maxOriginalValue = validValues.length > 0 ? Math.max(...validValues) : 0;
      const minOriginalValue = validValues.length > 0 ? Math.min(...validValues) : 0;
      const maxPositiveValue = validValues.filter(v => v > 0).length > 0 
        ? Math.max(...validValues.filter(v => v > 0)) 
        : 0;
      const minBarValue = getMinBarValue(allValues, maxPositiveValue, maxOriginalValue, minOriginalValue);
      const allOriginalValuesAreZero = data.every(v => v === 0) && 
                                       (!secondaryData || secondaryData.every(v => v === 0));
      
      let chartData: ChartDataPoint[];
      let maxValue: number;
      let hasZeroValues: boolean;
      
      if (hasSecondaryData && secondaryData && secondaryMetricName) {
        chartData = createBarChartDataWithSecondary(
          data,
          secondaryData,
          dates,
          metricName,
          secondaryMetricName,
          minBarValue
        );
        maxValue = getMaxValueFromChartData(chartData, metricName, secondaryMetricName);
        hasZeroValues = data.some(v => v === 0) || secondaryData.some(v => v === 0);
      } else {
        chartData = createBarChartData(data, dates, metricName, minBarValue);
        maxValue = getMaxValueFromChartData(chartData, metricName);
        hasZeroValues = data.some(v => v === 0);
      }
      
      const domain = getBarChartDomain(allOriginalValuesAreZero, hasZeroValues, maxValue, minBarValue, maxOriginalValue, minOriginalValue);
      return { chartData, yAxisDomain: domain };
    }
    
    if (hasSecondaryData && secondaryData && secondaryMetricName) {
      const chartData = createLineChartDataWithSecondary(
        data,
        secondaryData,
        dates,
        metricName,
        secondaryMetricName
      );
      const allValues = [...data, ...secondaryData];
      const domain = getLineChartDomain(allValues);
      return { chartData, yAxisDomain: domain };
    }
    
    const chartData = createLineChartData(data, dates, metricName);
    const domain = getLineChartDomain(data);
    return { chartData, yAxisDomain: domain };
  }, [
    data, 
    secondaryData, 
    dates, 
    metricName, 
    secondaryMetricName, 
    hasSecondaryData, 
    type,
    getMinBarValue, 
    getLineChartDomain,
    getBarChartDomain,
    createBarChartDataWithSecondary,
    createBarChartData,
    getMaxValueFromChartData,
    createLineChartDataWithSecondary,
    createLineChartData
  ]);

  const chartDataForBar = type === ChartType.BAR && 'chartData' in chartDataResult
    ? (chartDataResult as { chartData: ChartDataPoint[]; yAxisDomain?: [number, number] | undefined })
    : null;
  const chartDataForLine = type === ChartType.LINE && 'chartData' in chartDataResult
    ? (chartDataResult as { chartData: ChartDataPoint[]; yAxisDomain?: [number, number] | undefined })
    : null;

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
    fontSize: '11px',
    color: '#252F4A',
    marginBottom: '2px'
  }), []);

  const tooltipValueStyle = useMemo(() => ({
    fontSize: '12px',
    color: '#252F4A'
  }), []);

  const formatTooltipValue = useCallback((value: number | undefined): string => {
    if (value === undefined || value === null) {
      return '0';
    }
    
    if (!isFinite(value) || isNaN(value)) {
      return '0';
    }
    
    if (valueType === ChartValueType.PERCENTAGE) {
      return formatPercent(value / 100, 2);
    }
    
    return formatNumber(value, 0);
  }, [valueType]);

  const BarChartTooltip: React.FC<CustomTooltipProps> = ({ active, payload, coordinate }) => {
    if (!active || !payload || payload.length === 0) {
      if (barHoveredIndex !== null) {
        setBarHoveredIndex(null);
      }
      return null;
    }

    const firstPayload = payload[0];
    const dataPoint = firstPayload.payload as ChartDataPoint;
    const date = dataPoint?.date || '';
    
    const hoveredDataIndex = dataPoint?.index !== undefined 
      ? (hasSecondaryData ? Math.floor(dataPoint.index / 2) : dataPoint.index)
      : null;
    
    if (hoveredDataIndex !== null && barHoveredIndex !== hoveredDataIndex) {
      setBarHoveredIndex(hoveredDataIndex);
    }
    
    let primaryValue: number | undefined;
    let secondaryValue: number | undefined;
    
    for (const p of payload) {
      const point = p.payload as ChartDataPoint;
      if (p.name === metricName) {
        primaryValue = point?.originalValue;
      } else if (hasSecondaryData && p.name === secondaryMetricName) {
        secondaryValue = point?.originalValue;
      }
    }

    const tooltipStyle: React.CSSProperties = coordinate?.x !== undefined && coordinate?.y !== undefined && chartContainerRef.current
      ? {
          ...tooltipContainerStyle,
          left: `${chartContainerRef.current.getBoundingClientRect().left + coordinate.x + 10}px`,
          top: `${chartContainerRef.current.getBoundingClientRect().top + coordinate.y + 50}px`,
        }
      : tooltipContainerStyle;

    return (
      <div 
        style={tooltipStyle}
        data-testid="custom-tooltip"
      >
        <div style={tooltipDateStyle}>
          {date}
        </div>
        {primaryValue !== undefined && (
          <div style={tooltipValueStyle}>
            {metricName} {formatTooltipValue(primaryValue)}
          </div>
        )}
        {hasSecondaryData && secondaryValue !== undefined && (
          <div style={tooltipValueStyle}>
            {secondaryMetricName} {formatTooltipValue(secondaryValue)}
          </div>
        )}
      </div>
    );
  };

  const LineChartTooltip: React.FC<CustomTooltipProps> = ({ active, payload }) => {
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
            {metricName} {formatTooltipValue(tooltipData.value)}
          </div>
        </div>,
        document.body
      );
    }
    return null;
  };

  const commonTooltipProps = {
    content: <LineChartTooltip />,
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
        ref={chartContainerRef}
        style={{ width, height: chartHeight, outline: 'none', position: 'relative' }} 
        onMouseDown={(e) => e.preventDefault()}
      >
        <BarChart
          width={width}
          height={chartHeight}
          data={finalChartData}
          style={{ outline: 'none' }}
          margin={{ top: 0, right: 0, bottom: 0, left: 0 }}
          barCategoryGap="10%"
          barGap={hasSecondaryData ? "-50%" : "0%"}
          onMouseLeave={() => setBarHoveredIndex(null)}
        >
          <Tooltip 
            content={<BarChartTooltip />}
            cursor={{ stroke: '#ccc', strokeWidth: 1 }}
            allowEscapeViewBox={{ x: true, y: true }}
            isAnimationActive={false}
          />
          {finalYAxisDomain && <YAxis domain={finalYAxisDomain} hide allowDecimals={false} />}
          <Bar 
            dataKey={metricName}
            radius={[0, 0, 0, 0]}
            maxBarSize={hasSecondaryData ? 20 : 30}
            isAnimationActive={false}
          >
            {finalChartData.map((entry, index) => {
              const originalValue = entry.originalValue ?? 0;
              const isNegative = originalValue < 0;
              
              const dataIndex = hasSecondaryData ? Math.floor(index / 2) : index;
              const isHovered = barHoveredIndex !== null && dataIndex === barHoveredIndex;
              
              const fillColor = isHovered 
                ? '#000000' 
                : (isNegative ? '#ff0000' : effectiveColor);
              
              return (
                <Cell 
                  key={`cell-${index}`} 
                  fill={fillColor}
                />
              );
            })}
          </Bar>
          {hasSecondaryData && (
            <Bar 
              dataKey={secondaryMetricName}
              radius={[0, 0, 0, 0]}
              maxBarSize={20}
              isAnimationActive={false}
            >
              {finalChartData.map((entry, index) => {
                const originalValue = entry.originalValue ?? 0;
                const isNegative = originalValue < 0;
                
                const dataIndex = Math.floor(index / 2);
                const isHovered = barHoveredIndex !== null && dataIndex === barHoveredIndex;
                
                const fillColor = isHovered 
                  ? '#000000' 
                  : (isNegative ? '#ff0000' : secondaryColor);
                
                return (
                  <Cell 
                    key={`secondary-cell-${index}`} 
                    fill={fillColor}
                  />
                );
              })}
            </Bar>
          )}
        </BarChart>
      </div>
    );
  }

  if (type === ChartType.LINE && chartDataForLine) {
    const finalChartData: ChartDataPoint[] = chartDataForLine.chartData;
    const finalYAxisDomain: [number, number] | undefined = chartDataForLine.yAxisDomain;
    
    return (
      <div style={{ width, height, outline: 'none' }} onMouseDown={(e) => e.preventDefault()}>
        <LineChart 
          width={width}
          height={chartHeight}
          data={finalChartData}
          style={{ outline: 'none' }}
          margin={{ top: 0, right: 0, bottom: 0, left: 0 }}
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
        {finalYAxisDomain && <YAxis domain={finalYAxisDomain} hide allowDecimals={false} />}
        <Line 
          type="linear" 
          dataKey={metricName}
          stroke={color} 
          strokeWidth={1}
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
            type="linear" 
            dataKey={secondaryMetricName}
            stroke={secondaryColor} 
            strokeWidth={1}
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
