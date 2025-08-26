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
        case 'primary':
            variantClass = 'bg-blue-500 text-white hover:bg-blue-600';
            break;
        case 'outline':
            variantClass = 'border border-blue-300 text-blue-700 hover:bg-blue-50';
            break;
        case 'ghost':
            variantClass = 'w-full text-left text-sm hover:bg-gray-100 rounded-lg';
            break;
        case 'ghost-danger':
            variantClass = 'w-full text-left text-sm text-red-500 hover:bg-red-50 rounded-lg';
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
            sizeClass = 'px-4 py-2';
            break;
        case 'lg':
            sizeClass = 'px-6 py-3 text-sm h-12';
            break;
    }

    return (
        <button
            className={`cursor-pointer text-sm flex gap-2 items-center justify-center transition font-medium ${variantClass} ${sizeClass} ${className} rounded-lg transition-colors duration-200`}
            onClick={onClick}
            {...props}
            disabled={disabled}
        >
            {children}
        </button>
    );
};

export default Button;
