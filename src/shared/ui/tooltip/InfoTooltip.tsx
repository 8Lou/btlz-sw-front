'use client';

import React, { useState } from 'react';
import InfoIcon from '../../../../public/images/icons/InfoIcon';

interface InfoTooltipProps {
    text: string;
    position?: 'top' | 'bottom' | 'left' | 'right';
    className?: string;
}

const InfoTooltip = ({ text, position = 'bottom', className = '' }: InfoTooltipProps) => {
    const [showTooltip, setShowTooltip] = useState(false);

    const positionClasses = {
        top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
        bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
        left: 'right-full top-1/2 -translate-y-1/2 mr-2',
        right: 'left-full top-1/2 -translate-y-1/2 ml-2',
    };

    return (
        <div 
            className="relative inline-flex items-center"
            onMouseEnter={() => setShowTooltip(true)}
            onMouseLeave={() => setShowTooltip(false)}
        >
            <InfoIcon className="cursor-pointer" />
            {showTooltip && (
                <div className={`absolute ${positionClasses[position]} w-fit p-3 bg-white rounded-lg shadow-lg z-50 ${className}`}>
                    <div className="text-xs font-normal text-[#252F4A] whitespace-nowrap">
                        {text}
                    </div>
                </div>
            )}
        </div>
    );
};

export default InfoTooltip;

