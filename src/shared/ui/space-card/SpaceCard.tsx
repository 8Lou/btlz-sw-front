'use client';

import React, { useState } from 'react';
import Input from '../input/Input';
import Button from '../button/Button';
import { Upload } from 'lucide-react';
import { createWorkspace } from '@/api/api';
import { useToast } from '@/hooks/ToastContext';
import Image from 'next/image';

interface SpaceCardProps {
    initialData?: {
        spaceName: string;
        spaceDescription: string;
        photoUrl?: string;
    };
    onSuccess?: () => void;
}

interface ApiError {
    message: string;
}

const SpaceCard = ({ initialData, onSuccess }: SpaceCardProps) => {
    const [spaceName, setSpaceName] = useState(initialData?.spaceName || '');
    const [spaceDescription, setSpaceDescription] = useState(initialData?.spaceDescription || '');
    const [photoPreview, setPhotoPreview] = useState<string>(initialData?.photoUrl || '');
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [loading, setLoading] = useState(false);
    const { showToast } = useToast();

    const validateForm = () => {
        const newErrors: Record<string, string> = {};
        
        if (!spaceName.trim()) {
            newErrors.spaceName = 'Введите название пространства';
        }

        if (!spaceDescription.trim()) {
            newErrors.spaceDescription = 'Введите описание пространства';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setPhotoPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
            setErrors(prev => ({ ...prev, photo: '' }));
        }
    };

    const handleSubmit = async () => {
        if (!validateForm()) {
            return;
        }

        try {
            setLoading(true);
            await createWorkspace<{ 
                message: string;
                data: { 
                    id: number; 
                    name: string; 
                    description: string;
                } 
            }>({
                name: spaceName,
                description: spaceDescription
            });

            showToast('Пространство успешно создано', 'access');
            
            // Reset form
            setSpaceName('');
            setSpaceDescription('');
            setPhotoPreview('');
            setErrors({});

            // Notify parent component
            onSuccess?.();
        } catch (error) {
            const apiError = error as ApiError;
            showToast(`Ошибка: ${apiError.message}`, 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full overflow-hidden">
            <div className="space-y-4 m-1">
                <Input
                    label="Название пространства"
                    value={spaceName}
                    onChange={(e) => {
                        setSpaceName(e.target.value);
                        setErrors(prev => ({ ...prev, spaceName: '' }));
                    }}
                    placeholder="Введите название"
                    required
                    className={errors.spaceName ? 'border-red-500' : ''}
                />
                {errors.spaceName && (
                    <p className="text-red-500 text-sm -mt-2">{errors.spaceName}</p>
                )}

                <Input
                    label="Описание пространства"
                    value={spaceDescription}
                    onChange={(e) => {
                        setSpaceDescription(e.target.value);
                        setErrors(prev => ({ ...prev, spaceDescription: '' }));
                    }}
                    placeholder="Введите описание"
                    required
                    className={errors.spaceDescription ? 'border-red-500' : ''}
                />
                {errors.spaceDescription && (
                    <p className="text-red-500 text-sm -mt-2">{errors.spaceDescription}</p>
                )}

                <div className="space-y-2">
                    <label className="block text-sm text-gray-600">Фото пространства (необязательно)</label>
                    <div className="relative">
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handlePhotoChange}
                            className="hidden"
                            id="photo-upload"
                        />
                        <label
                            htmlFor="photo-upload"
                            className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${
                                errors.photo 
                                    ? 'border-red-500 hover:border-red-600' 
                                    : 'border-gray-300 hover:border-blue-500'
                            }`}
                        >
                            {photoPreview ? (
                                <div className="relative w-full h-full">
                                    <Image
                                        src={photoPreview}
                                        alt="Preview"
                                        fill
                                        className="object-cover rounded-lg"
                                    />
                                </div>
                            ) : (
                                <div className="flex flex-col items-center">
                                    <Upload className="w-8 h-8 text-gray-400 mb-2" />
                                    <span className="text-sm text-gray-500 text-center">
                                        Нажмите для загрузки фото,
                                        <p>поддерживаются форматы только:</p>
                                        <p>jpg, jpeg, png, gif</p>
                                    </span>
                                </div>
                            )}
                        </label>
                    </div>
                    {errors.photo && (
                        <p className="text-red-500 text-sm">{errors.photo}</p>
                    )}
                </div>

                <Button
                    onClick={handleSubmit}
                    className="w-full mt-4"
                    disabled={loading}
                >
                    {loading ? 'Создание...' : 'Добавить пространство'}
                </Button>
            </div>
        </div>
    );
};

export default SpaceCard; 