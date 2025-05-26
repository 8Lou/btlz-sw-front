'use client';

import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'link' | 'outline' | 'ghost';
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
            variantClass = 'bg-blue-500 text-white hover:bg-blue-600 rounded-lg';
            break;
        case 'link':
            variantClass = 'text-blue-500 hover:underline bg-transparent p-0';
            break;
        case 'outline':
            variantClass = 'border border-blue-500 text-blue-500 hover:bg-blue-50 rounded-lg';
            break;
        case 'ghost':
            variantClass = 'w-full text-left text-sm hover:bg-gray-100 rounded-lg';
            break;
    }

    switch (size) {
        case 'sm':
            sizeClass = 'py-1 px-2 text-sm';
            break;
        case 'md':
            sizeClass = 'py-2 px-4 text-base';
            break;
        case 'lg':
            sizeClass = 'py-3 px-6 text-lg';
            break;
    }

    return (
        <button
            className={`cursor-pointer flex gap-2 items-center transition font-medium ${variantClass} ${sizeClass} ${className}`}
            onClick={onClick}
            {...props}
            disabled={disabled}
        >
            {children}
        </button>
    );
};

export default Button;
