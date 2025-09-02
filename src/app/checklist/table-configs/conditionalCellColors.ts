import {Row} from "@/components/table/types/types";

const calculateBoundaries = (data: Row[], columnKey: string) => {
    const values = data
        .map(row => row[columnKey])
        .filter(value => value !== null && value !== undefined && value !== '')
        .map(value => typeof value === 'string' ? parseFloat(value) : Number(value))
        .filter(num => !isNaN(num));

    if (values.length === 0) {
        return { min: 0, max: 100, avg: 50 };
    }

    const min = Math.min(...values);
    const max = Math.max(...values);
    const avg = values.reduce((sum, val) => sum + val, 0) / values.length;

    return { min, max, avg };
};

const getOpenCardCountColor = (value: number | string | null, data: Row[]): string => {
    if (value === null || value === undefined || value === '') {
        return '';
    }
    
    const numValue = typeof value === 'string' ? parseFloat(value) : value;
    
    if (isNaN(numValue)) {
        return '';
    }

    const boundaries = calculateBoundaries(data, 'openCardCount');
    const { min, max } = boundaries;

    const range = max - min;
    if (range === 0) return 'bg-green-400';
    
    const percentile = (numValue - min) / range;

    if (percentile <= 0.1) {
        return 'bg-green-50';
    } else if (percentile <= 0.2) {
        return 'bg-green-100';
    } else if (percentile <= 0.3) {
        return 'bg-green-100';
    } else if (percentile <= 0.4) {
        return 'bg-green-200';
    } else if (percentile <= 0.5) {
        return 'bg-green-200';
    } else if (percentile <= 0.6) {
        return 'bg-green-300';
    } else if (percentile <= 0.7) {
        return 'bg-green-300';
    } else if (percentile <= 0.8) {
        return 'bg-green-400';
    } else if (percentile <= 0.9) {
        return 'bg-green-400';
    } else {
        return 'bg-green-400';
    }
};

const getTextColor = (value: number | string | null): string => {
    if (value === null || value === undefined || value === '') {
        return '';
    }
    
    const numValue = typeof value === 'string' ? parseFloat(value) : value;
    
    if (isNaN(numValue)) {
        return '';
    }
    
    if (numValue > 0) {
        return 'text-green-600';
    } else if (numValue < 0) {
        return 'text-red-600';
    }
    
    return '';
};

const getAvgPositionColor = (value: number | string | null, data: Row[]): string => {
    if (value === null || value === undefined || value === '') {
        return '';
    }
    
    const numValue = typeof value === 'string' ? parseFloat(value) : value;
    
    if (isNaN(numValue)) {
        return '';
    }

    const totalSum = data
        .map(row => row.avgPosition)
        .filter(val => val !== null && val !== undefined && val !== '')
        .map(val => typeof val === 'string' ? parseFloat(val) : Number(val))
        .filter(num => !isNaN(num))
        .reduce((sum, val) => sum + val, 0);
    
    if (totalSum === 0) {
        return '';
    }

    const percentage = (numValue / totalSum) * 100;
    
    if (percentage <= 80) {
        return 'bg-green-400';
    } else if (percentage <= 100) {
        return 'bg-yellow-400';
    } else {
        return 'bg-red-400';
    }
};

const getOrganicPercentColor = (value: number | string | null): string => {
    if (value === null || value === undefined || value === '') {
        return '';
    }
    
    const numValue = typeof value === 'string' ? parseFloat(value) : value;
    
    if (isNaN(numValue)) {
        return '';
    }

    if (numValue <= 0.1) {
        return 'bg-green-50';
    } else if (numValue <= 0.2) {
        return 'bg-green-100';
    } else if (numValue <= 0.3) {
        return 'bg-green-200';
    } else if (numValue <= 0.4) {
        return 'bg-green-300';
    } else if (numValue <= 0.5) {
        return 'bg-green-400';
    } else if (numValue <= 0.6) {
        return 'bg-green-400';
    } else if (numValue <= 0.7) {
        return 'bg-green-400';
    } else if (numValue <= 0.8) {
        return 'bg-green-400';
    } else if (numValue <= 0.9) {
        return 'bg-green-400';
    } else {
        return 'bg-green-400';
    }
};

const calculatePercentile = (data: Row[], columnKey: string, percentile: number): number => {
    const values = data
        .map(row => row[columnKey])
        .filter(value => value !== null && value !== undefined && value !== '')
        .map(value => typeof value === 'string' ? parseFloat(value) : Number(value))
        .filter(num => !isNaN(num))
        .sort((a, b) => a - b);
    
    if (values.length === 0) return 0;
    
    const index = Math.ceil((percentile / 100) * values.length) - 1;
    return values[Math.max(0, index)];
};

const getThreePointColor = (value: number | string | null, data: Row[], columnKey: string, isGreen: boolean = true): string => {
    if (value === null || value === undefined || value === '') {
        return '';
    }
    
    const numValue = typeof value === 'string' ? parseFloat(value) : value;
    
    if (isNaN(numValue)) {
        return '';
    }
    
    const values = data
        .map(row => row[columnKey])
        .filter(val => val !== null && val !== undefined && val !== '')
        .map(val => typeof val === 'string' ? parseFloat(val) : Number(val))
        .filter(num => !isNaN(num));
    
    if (values.length === 0) {
        return '';
    }
    
    const min = Math.min(...values);
    const max = Math.max(...values);
    const percentile80 = calculatePercentile(data, columnKey, 80);
    
    if (min === max) {
        return isGreen ? 'bg-green-200' : 'bg-red-200';
    }

    let colorClass = '';
    
    if (numValue <= min) {
        colorClass = isGreen ? 'bg-green-50' : 'bg-red-50';
    } else if (numValue <= percentile80) {
        const range = percentile80 - min;
        const position = (numValue - min) / range;
        
        if (position <= 0.25) {
            colorClass = isGreen ? 'bg-green-100' : 'bg-red-100';
        } else if (position <= 0.5) {
            colorClass = isGreen ? 'bg-green-200' : 'bg-red-200';
        } else if (position <= 0.75) {
            colorClass = isGreen ? 'bg-green-300' : 'bg-red-300';
        } else {
            colorClass = isGreen ? 'bg-green-400' : 'bg-red-400';
        }
    } else {
        const range = max - percentile80;
        const position = (numValue - percentile80) / range;
        
        if (position <= 0.5) {
            colorClass = isGreen ? 'bg-green-500' : 'bg-red-500';
        } else if (position <= 0.75) {
            colorClass = isGreen ? 'bg-green-600' : 'bg-red-600';
        } else {
            colorClass = isGreen ? 'bg-green-700' : 'bg-red-700';
        }
    }
    
    return colorClass;
};

export const getConditionalCellColor = (columnKey: string, row: Row, data?: Row[]): string => {
    const value = row[columnKey];
    
    switch (columnKey) {
        case 'openCardCount':
        case 'openCardCountJam':
            return getOpenCardCountColor(value, data || []);
        
        case 'avgPosition':
            return getAvgPositionColor(value, data || []);
        
        case 'avgPrice':
        case 'avgPriceWithSpp':
            return getThreePointColor(value, data || [], columnKey, true);
        
        case 'percMpRub':
        case 'deliveryMpWithBuyoutRub':
            return getThreePointColor(value, data || [], columnKey, false);
        
        case 'organicPercent':
            return getOrganicPercentColor(value);
        
        case 'openCardDynamic':
        case 'ctrAutoSubjectDiff':
        case 'ctrKeywordsSearchSubjectDiff':
        case 'ctrSearchSubjectDiff':
            return getTextColor(value);
        
        default:
            return '';
    }
};
