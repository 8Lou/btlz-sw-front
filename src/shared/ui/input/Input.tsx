'use client';

import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label: string;
    togglePassword?: boolean; // включить/выключить возможность скрытия пароля
}

const Input = ({ label, togglePassword = false, type, ...props }: InputProps) => {
    const [showPassword, setShowPassword] = useState(false);
    const isPassword = togglePassword && type === 'password';

    return (
        <div className="relative">
            <label className="block text-sm text-gray-600 mb-1">{label}</label>
            <input
                {...props}
                type={isPassword ? (showPassword ? 'text' : 'password') : type}
                className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 bg-gray-50"
            />
            {isPassword && (
                <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute cursor-pointer right-3 top-9 text-gray-500 hover:text-gray-700"
                    tabIndex={-1}
                >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
            )}
        </div>
    );
};

export default Input;
