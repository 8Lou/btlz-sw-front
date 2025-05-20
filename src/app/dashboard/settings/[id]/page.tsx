'use client';

import { useParams } from 'next/navigation';

export default function SpaceSettingsPage() {
    const params = useParams();
    const spaceId = params.spaceId as string;

    return (
        <div className="mt-14 ml-14 min-h-screen px-4 py-8">
            <div className="max-w-7xl mx-auto">
                <h1 className="text-2xl font-semibold text-gray-800 mb-2">
                    Настройки пространства
                </h1>
                <p className="text-gray-600">
                    ID пространства: {spaceId}
                </p>
            </div>
        </div>
    );
}