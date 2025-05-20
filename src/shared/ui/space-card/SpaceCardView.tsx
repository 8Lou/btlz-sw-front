'use client';

import React from 'react';
import Image from 'next/image';

interface SpaceCardViewProps {
    name: string;
    photoUrl: string;
    ozonToken: string;
    wbToken: string;
}

const SpaceCardView = ({ name, photoUrl, ozonToken, wbToken }: SpaceCardViewProps) => {
    return (
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
            <div className="relative h-48 w-full">
                <Image
                    src={photoUrl}
                    alt={name}
                    fill
                    className="object-cover"
                />
            </div>
            <div className="p-4">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">{name}</h3>
                <div className="space-y-2">
                    <div className="flex items-center text-sm text-gray-600">
                        <span className="font-medium mr-2">Ozon:</span>
                        <span className="truncate">{ozonToken}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                        <span className="font-medium mr-2">WB:</span>
                        <span className="truncate">{wbToken}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SpaceCardView; 