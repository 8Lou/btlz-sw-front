'use client';

import React, { useState } from 'react';
import EyeIcon from "../../../../public/images/icons/EyeIcon";
import EyeSlashIcon from "../../../../public/images/icons/EyeSlashIcon";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    togglePassword?: boolean;
}

const Input = ({ label, togglePassword = false, type, ...props }: InputProps) => {
    const [showPassword, setShowPassword] = useState(false);
    const isPassword = togglePassword && type === 'password';

    return (
        <div className="relative">
            {label && <label className="block text-sm text-gray-600 mb-1">{label}</label>}
            <input
                {...props}
                type={isPassword ? (showPassword ? 'text' : 'password') : type}
                className="w-full px-3 py-2 pr-10 border border-[#DBDFE9] rounded-md focus:outline-none focus:ring-2 focus:ring-[#762ADA] bg-[#F9F9F9]"
            />
            {isPassword && (
                <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute cursor-pointer right-3 top-3.5 text-gray-500 hover:text-gray-700"
                    tabIndex={-1}
                >
                    {showPassword ? (
                        <EyeIcon color="#99A1B7" width={17} height={15} />
                    ) : (
                        <EyeSlashIcon color="#99A1B7" width={17} height={15} />
                    )}
                </button>
            )}
        </div>
    );
};

export default Input;
