'use client';

import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'outline' | 'ghost' | 'ghost-danger' | 'link';
    size?: 'sm' | 'md' | 'lg';
    children: React.ReactNode;
    onClick?: () => void;
    disabled?: boolean;
}

const Button = ({ variant = 'primary', size = 'md', children, className = '', onClick, disabled, ...props }: ButtonProps) => {
    let variantClass = '';
    let sizeClass = '';

    switch (variant) {
        //dont change
        case 'primary':
            variantClass = 'bg-[#762ADA] text-white active:bg-[#5911B7]';
            break;
        //dont change
        case 'outline':
            variantClass = 'border border-[#DBDFE9] text-[#4B5675] active:bg-[#F9F9F9]';
            break;
        case 'ghost':
            variantClass = 'w-full text-left text-sm hover:bg-gray-100';
            break;
        case 'ghost-danger':
            variantClass = 'w-full text-left text-sm text-red-500 hover:bg-red-50';
            break;
        case 'link':
            variantClass = 'text-blue-500 hover:text-blue-600';
            break;
    }

    switch (size) {
        case 'sm':
            sizeClass = 'px-2 py-1 text-sm';
            break;
        case 'md':
            //dont change
            sizeClass = 'py-[9px] text-sm/3';
            break;
        case 'lg':
            //dont change
            sizeClass = 'px-6 py-3 text-base h-12';
            break;
    }

    if (disabled) {
        switch (variant) {
            case 'primary':
                variantClass = 'bg-[#EBEDF2] text-[#99A1B7]';
                break;
            case 'outline':
                variantClass = 'border border-gray-300 text-gray-400 bg-gray-50';
                break;
            case 'ghost':
            case 'ghost-danger':
            case 'link':
                variantClass = 'text-gray-400';
                break;
        }
    }

    const stateClass = disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer';

    return (
        <button
            className={`${stateClass} text-sm flex gap-2 items-center justify-center transition font-medium ${variantClass} ${sizeClass} ${className} rounded-md transition-colors duration-200`}
            onClick={onClick}
            {...props}
            disabled={disabled}
        >
            {children}
        </button>
    );
};

export default Button;
