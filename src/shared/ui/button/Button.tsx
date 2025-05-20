'use client';

import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'link' | 'outline' | 'ghost';
    children: React.ReactNode;
    onClick?: () => void;
}

const Button = ({ variant = 'primary', children, className = '', onClick, ...props }: ButtonProps) => {
    let variantClass = '';

    switch (variant) {
        case 'primary':
            variantClass = 'bg-blue-500 text-white hover:bg-blue-600 py-2 px-4 rounded-lg';
            break;
        case 'link':
            variantClass = 'text-blue-500 hover:underline bg-transparent p-0';
            break;
        case 'outline':
            variantClass = 'border border-blue-500 text-blue-500 hover:bg-blue-50 py-2 px-4 rounded-lg';
            break;
        case 'ghost':
            variantClass = 'w-full text-left text-sm hover:bg-gray-100 py-2 px-4 rounded-lg';
            break;
    }

    return (
        <button
            className={`cursor-pointer transition font-medium ${variantClass} ${className}`}
            onClick={onClick}
            {...props}
        >
            {children}
        </button>
    );
};

export default Button;
