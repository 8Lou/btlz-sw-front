'use client';

import React from 'react';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
    label?: string;
}

const Textarea = ({ label, ...props }: TextareaProps) => {
    return (
        <div className="relative">
            {label && <label className="block text-sm text-gray-600 mb-1">{label}</label>}
            <textarea
                {...props}
                className="w-full min-h-[150px] px-3 py-2 border border-[#DBDFE9] rounded-md focus:outline-none focus:ring-2 focus:ring-[#762ADA] bg-[#F9F9F9] resize-none"
            />
        </div>
    );
};

export default Textarea;
