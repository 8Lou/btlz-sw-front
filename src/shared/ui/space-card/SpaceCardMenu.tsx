import React, { useRef, useEffect } from 'react';
import { Settings, Trash2 } from 'lucide-react';
import Button from '@/shared/ui/button/Button';
import Link from 'next/link';
import { routes } from '@/routes/routes';

interface SpaceCardMenuProps {
    slug: string;
    isOpen: boolean;
    onClose: () => void;
    onDelete: () => void;
}

const SpaceCardMenu = ({ slug, isOpen, onClose, onDelete }: SpaceCardMenuProps) => {
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                onClose();
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div
            ref={menuRef}
            className="absolute right-0 mt-2 w-38 bg-white rounded-lg shadow-lg p-1 z-10"
        >
            <Link href={routes.SPACE_SETTINGS(slug)}>
                <Button
                    variant="ghost"
                    className="text-gray-600 flex items-center gap-2"
                >
                    <Settings size={16} />
                    Настройки
                </Button>
            </Link>
            <Button
                variant="ghost"
                onClick={onDelete}
                className="text-red-600 flex items-center gap-2"
            >
                <Trash2 size={16} />
                Удалить
            </Button>
        </div>
    );
};

export default SpaceCardMenu; 