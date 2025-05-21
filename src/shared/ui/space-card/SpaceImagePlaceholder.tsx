import React from 'react';
import { Image as ImageIcon } from 'lucide-react';

interface SpaceImagePlaceholderProps {
    name: string;
}

const SpaceImagePlaceholder = ({ name }: SpaceImagePlaceholderProps) => {
    return (
        <div className="w-full h-full bg-gray-100 flex flex-col items-center justify-center">
            <ImageIcon className="w-12 h-12 text-gray-400 mb-2" />
            <span className="text-sm text-gray-500">Нет фото</span>
        </div>
    );
};

export default SpaceImagePlaceholder; 