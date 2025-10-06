'use client';

import React from 'react';

interface RadioProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    disabled?: boolean;
}

const Radio = ({ label, disabled = false, className = '', checked, ...props }: RadioProps) => {
    return (
        <div className="flex items-center gap-2">
            <div className="relative">
                <input
                    {...props}
                    type="radio"
                    disabled={disabled}
                    checked={checked}
                    className="sr-only"
                />
                <div 
                    className={`w-[22px] h-[22px] rounded-full border-1 flex items-center justify-center transition-colors ${
                        checked 
                            ? 'border-[#762ADA] bg-[#762ADA]' 
                            : 'border-[#DBDFE9] bg-[#F1F1F4]'
                    } ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'} ${className}`}
                >
                    {checked && (
                        <div className="w-[12px] h-[12px] rounded-full bg-white"></div>
                    )}
                </div>
            </div>
            {label && (
                <label 
                    className={`text-sm text-gray-700 ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                    htmlFor={props.id}
                >
                    {label}
                </label>
            )}
        </div>
    );
};

export default Radio;
