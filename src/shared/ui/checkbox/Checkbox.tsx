'use client';

import React from 'react';

interface CheckboxProps {
    checked?: boolean;
    indeterminate?: boolean;
    disabled?: boolean;
    onChange?: (checked: boolean) => void;
    size?: 'sm' | 'md' | 'lg';
    className?: string;
}

const Checkbox = ({ 
    disabled = false, 
    checked = false,
    indeterminate = false,
    onChange,
    size = 'md',
    className = '', 
}: CheckboxProps) => {
    const handleClick = () => {
        if (!disabled && onChange) {
            onChange(!checked);
        }
    };

    const sizeClasses = {
        sm: 'w-[18px] h-[18px]',
        md: 'w-[22px] h-[22px]',
        lg: 'w-[26px] h-[26px]',
    };

    const iconSizes = {
        sm: { checkWidth: 10, checkHeight: 8, minusWidth: 10 },
        md: { checkWidth: 12, checkHeight: 10, minusWidth: 12 },
        lg: { checkWidth: 14, checkHeight: 12, minusWidth: 14 },
    };

    const currentIconSize = iconSizes[size];

    return (
        <div 
            onClick={handleClick}
            className={`${sizeClasses[size]} rounded border flex items-center justify-center transition-colors ${
                disabled
                    ? 'border-[#DBDFE9] bg-[#F1F1F4] cursor-not-allowed'
                    : checked || indeterminate
                    ? 'border-[#762ADA] bg-[#762ADA] cursor-pointer'
                    : 'border-[#DBDFE9] bg-white cursor-pointer hover:border-[#762ADA]'
            } ${className}`}
        >
            {!disabled && checked && !indeterminate && (
                <svg width={currentIconSize.checkWidth} height={currentIconSize.checkHeight} viewBox="0 0 12 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path 
                        d="M1 5L4.5 8.5L11 1" 
                        stroke="white" 
                        strokeWidth="2" 
                        strokeLinecap="round" 
                        strokeLinejoin="round"
                    />
                </svg>
            )}
            {!disabled && indeterminate && (
                <svg width={currentIconSize.minusWidth} height="2" viewBox="0 0 12 2" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path 
                        d="M1 1H11" 
                        stroke="white" 
                        strokeWidth="2" 
                        strokeLinecap="round"
                    />
                </svg>
            )}
            {disabled && (checked || indeterminate) && (
                <svg width={currentIconSize.checkWidth} height={currentIconSize.checkHeight} viewBox="0 0 12 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path 
                        d="M1 5L4.5 8.5L11 1" 
                        stroke="#99A1B7" 
                        strokeWidth="2" 
                        strokeLinecap="round" 
                        strokeLinejoin="round"
                    />
                </svg>
            )}
        </div>
    );
};

export default Checkbox;

