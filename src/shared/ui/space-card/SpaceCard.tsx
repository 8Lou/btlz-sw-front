'use client';

import React, { useState } from 'react';
import Input from '../input/Input';
import Button from '../button/Button';
import { Upload } from 'lucide-react';

interface SpaceCardProps {
    onSubmit: (data: {
        ozonToken: string;
        wbToken: string;
        spaceName: string;
        spacePhoto: File | null;
    }) => void;
    initialData?: {
        ozonToken: string;
        wbToken: string;
        spaceName: string;
        spacePhoto: File | null;
        photoUrl?: string;
    };
}

const SpaceCard = ({ onSubmit, initialData }: SpaceCardProps) => {
    const [ozonToken, setOzonToken] = useState(initialData?.ozonToken || '');
    const [wbToken, setWbToken] = useState(initialData?.wbToken || '');
    const [spaceName, setSpaceName] = useState(initialData?.spaceName || '');
    const [spacePhoto, setSpacePhoto] = useState<File | null>(initialData?.spacePhoto || null);
    const [photoPreview, setPhotoPreview] = useState<string>(initialData?.photoUrl || '');
    const [errors, setErrors] = useState<Record<string, string>>({});

    const validateForm = () => {
        const newErrors: Record<string, string> = {};
        
        if (!spaceName.trim()) {
            newErrors.spaceName = 'Введите название пространства';
        }
        if (!ozonToken.trim()) {
            newErrors.ozonToken = 'Введите токен Ozon';
        }
        if (!wbToken.trim()) {
            newErrors.wbToken = 'Введите токен Wildberries';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSpacePhoto(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setPhotoPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
            setErrors(prev => ({ ...prev, photo: '' }));
        }
    };

    const handleSubmit = () => {
        if (!validateForm()) {
            return;
        }

        onSubmit({
            ozonToken,
            wbToken,
            spaceName,
            spacePhoto,
        });

        setOzonToken('');
        setWbToken('');
        setSpaceName('');
        setSpacePhoto(null);
        setPhotoPreview('');
        setErrors({});
    };

    return (
        <div className="w-full overflow-hidden">
            <div className="space-y-4">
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
                    label="Токен Ozon"
                    value={ozonToken}
                    onChange={(e) => {
                        setOzonToken(e.target.value);
                        setErrors(prev => ({ ...prev, ozonToken: '' }));
                    }}
                    placeholder="Введите токен Ozon"
                    required
                    className={errors.ozonToken ? 'border-red-500' : ''}
                />
                {errors.ozonToken && (
                    <p className="text-red-500 text-sm -mt-2">{errors.ozonToken}</p>
                )}

                <Input
                    label="Токен Wildberries"
                    value={wbToken}
                    onChange={(e) => {
                        setWbToken(e.target.value);
                        setErrors(prev => ({ ...prev, wbToken: '' }));
                    }}
                    placeholder="Введите токен Wildberries"
                    required
                    className={errors.wbToken ? 'border-red-500' : ''}
                />
                {errors.wbToken && (
                    <p className="text-red-500 text-sm -mt-2">{errors.wbToken}</p>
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
                                <img
                                    src={photoPreview}
                                    alt="Preview"
                                    className="w-full h-full object-cover rounded-lg"
                                />
                            ) : (
                                <div className="flex flex-col items-center">
                                    <Upload className="w-8 h-8 text-gray-400 mb-2" />
                                    <span className="text-sm text-gray-500">
                                        Нажмите для загрузки фото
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
                >
                    {initialData ? 'Сохранить изменения' : 'Добавить пространство'}
                </Button>
            </div>
        </div>
    );
};

export default SpaceCard; 