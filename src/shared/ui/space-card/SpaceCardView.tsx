'use client';

import React, { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { MoreVertical, Trash2, Settings, CircleArrowRight } from 'lucide-react';
import Modal from '@/shared/ui/modal/Modal';
import Button from '@/shared/ui/button/Button';
import Link from "next/link";
import {routes} from "@/routes/routes";

interface SpaceCardViewProps {
    id: string;
    name: string;
    photoUrl: string;
    ozonToken: string;
    wbToken: string;
    onDelete: (id: string) => void;
}

const SpaceCardView = ({ id, name, photoUrl, ozonToken, wbToken, onDelete }: SpaceCardViewProps) => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsMenuOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleDeleteClick = () => {
        setIsMenuOpen(false);
        setIsDeleteModalOpen(true);
    };

    const handleConfirmDelete = () => {
        onDelete(id);
        setIsDeleteModalOpen(false);
    };

    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map(word => word[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };

    const isOwned = ozonToken || wbToken;

    return (
        <>
            <div className={`relative bg-white rounded-xl shadow-md overflow-hidden border-2 ${
                isOwned ? 'border-green-500' : 'border-yellow-500'
            }`}>
                <div className="relative h-48 w-full">
                    <Link href={routes.SALES_FUNNEL}>
                        <Image
                            src={photoUrl}
                            alt={name}
                            fill
                            className="object-cover"
                        />
                    </Link>
                    <div className="absolute top-2 right-2">
                        <div
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                            className="cursor-pointer p-1 bg-white/80 rounded-full hover:bg-white transition-colors"
                        >
                            <MoreVertical size={20} />
                        </div>
                        
                        {isMenuOpen && (
                            <div
                                ref={menuRef}
                                className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-1 z-10"
                            >
                                <Link href={routes.SPACE_SETTINGS(id)}>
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
                                    onClick={handleDeleteClick}
                                    className="text-red-600 flex items-center gap-2"
                                >
                                    <Trash2 size={16} />
                                    Удалить
                                </Button>
                            </div>
                        )}
                    </div>
                </div>
                <div className="p-4">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-semibold">
                            {getInitials(name)}
                        </div>
                        <h3 className="text-lg font-semibold text-gray-800">{name}</h3>
                    </div>
                    <div className="flex justify-between">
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
                        <Link href={routes.SALES_FUNNEL}>
                            <CircleArrowRight color="oklch(62.3% .214 259.815)" size={40} />
                        </Link>
                    </div>
                </div>
            </div>

            <Modal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                title="Подтверждение удаления"
            >
                <div className="p-4">
                    <p className="text-gray-600 mb-6">
                        Вы уверены, что хотите удалить пространство {name}? Это действие нельзя будет отменить.
                    </p>
                    <div className="flex justify-end gap-4">
                        <Button
                            variant="outline"
                            onClick={() => setIsDeleteModalOpen(false)}
                        >
                            Отмена
                        </Button>
                        <Button
                            variant="primary"
                            onClick={handleConfirmDelete}
                            className="bg-red-600 hover:bg-red-700"
                        >
                            Удалить
                        </Button>
                    </div>
                </div>
            </Modal>
        </>
    );
};

export default SpaceCardView; 