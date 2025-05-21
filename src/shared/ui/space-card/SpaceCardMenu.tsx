import React, { useRef, useEffect } from 'react';
import { Edit, Settings, Trash2 } from 'lucide-react';
import Button from '@/shared/ui/button/Button';
import Link from 'next/link';
import { routes } from '@/routes/routes';

interface SpaceCardMenuProps {
    spaceId: string;
    spaceName: string;
    isOpen: boolean;
    onClose: () => void;
    onEdit: () => void;
    onDelete: () => void;
}

const SpaceCardMenu = ({ spaceId, spaceName, isOpen, onClose, onEdit, onDelete }: SpaceCardMenuProps) => {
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
            className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-1 z-10"
        >
            <Button
                variant="ghost"
                onClick={onEdit}
                className="text-gray-600 flex items-center gap-2"
            >
                <Edit size={16} />
                Редактировать
            </Button>
            <Link href={routes.SPACE_SETTINGS(spaceId)}>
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