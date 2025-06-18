'use client';

import React, {useState, useEffect} from 'react';
import Image from 'next/image';
import {Edit2, Trash2, UserPlus} from 'lucide-react';
import Button from '@/shared/ui/button/Button';
import Input from '@/shared/ui/input/Input';
import SpaceImagePlaceholder from "@/shared/ui/space-card/SpaceImagePlaceholder";
import Modal from "@/shared/ui/modal/Modal";
import {Select} from "@/shared/ui/select/Select";
import { useParams } from 'next/navigation';
import { getWorkspaces, updateWorkspace, uploadWorkspaceImage } from '@/api/api';
import { useToast } from '@/hooks/ToastContext';
import Sidebar from "@/components/Sidebar";

// Моковые данные для токенов
const mockTokens = [
    {id: 1, name: 'Ozon Client ID', token: 'ozon-client-id-123456789', status: 'active'},
    {id: 2, name: 'Ozon API Key', token: 'ozon-api-key-987654321', status: 'active'},
    {id: 3, name: 'Ozon Seller ID', token: 'ozon-seller-id-456789123', status: 'active'},
    {id: 4, name: 'Ozon Campaign ID', token: 'ozon-campaign-id-789123456', status: 'active'},
    {id: 5, name: 'Wildberries API Key', token: 'wb-api-key-123456789', status: 'inactive'},
];

// Моковые данные для пользователей
const mockUsers = [
    {id: 1, name: 'Иван Иванов', email: 'ivan@example.com', role: 'admin', status: 'active'},
    {id: 2, name: 'Петр Петров', email: 'petr@example.com', role: 'manager', status: 'active'},
    {id: 3, name: 'Анна Сидорова', email: 'anna@example.com', role: 'viewer', status: 'inactive'},
];

const MARKETPLACE_OPTIONS = ['Ozon', 'Wildberries'];

const TOKEN_TYPE_OPTIONS = {
    'Ozon': ['Client ID', 'API Key', 'Seller ID', 'Campaign ID'],
    'Wildberries': ['API Key'],
};

const ROLE_OPTIONS = ['Администратор', 'Менеджер', 'Наблюдатель'];

interface Workspace {
    id: number;
    name: string;
    description: string;
    slug: string;
    image: string | null;
    ownerId: number;
    createdAt: string;
    updatedAt: string;
}

interface WorkspacesResponse {
    data: Workspace[];
}

interface ApiError {
    message: string;
}

export default function SettingsPage() {
    const params = useParams();
    const { showToast } = useToast();
    const [isEditing, setIsEditing] = useState(false);
    const [spaceName, setSpaceName] = useState('');
    const [spaceDescription, setSpaceDescription] = useState('');
    const [spacePhoto, setSpacePhoto] = useState('');
    const [loading, setLoading] = useState(true);
    const [workspaceId, setWorkspaceId] = useState<number | null>(null);
    const [isAddTokenModalOpen, setIsAddTokenModalOpen] = useState(false);
    const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
    const [isDeleteTokenModalOpen, setIsDeleteTokenModalOpen] = useState(false);
    const [isDeleteUserModalOpen, setIsDeleteUserModalOpen] = useState(false);
    const [selectedMarketplace, setSelectedMarketplace] = useState('');
    const [selectedTokenType, setSelectedTokenType] = useState('');
    const [tokenValue, setTokenValue] = useState('');
    const [newUserName, setNewUserName] = useState('');
    const [newUserEmail, setNewUserEmail] = useState('');
    const [newUserRole, setNewUserRole] = useState('');
    const [tokenToDelete, setTokenToDelete] = useState<number | null>(null);
    const [userToDelete, setUserToDelete] = useState<number | null>(null);

    useEffect(() => {
        const fetchWorkspaceData = async () => {
            try {
                setLoading(true);
                const response = await getWorkspaces<WorkspacesResponse>();
                const workspace = response.data.find(w => w.slug === params.slug);
                if (workspace) {
                    setSpaceName(workspace.name);
                    setSpaceDescription(workspace.description);
                    // TODO вынести `https://system10x.btlz-api.ru` в константу
                    setSpacePhoto(workspace.image ? `https://system10x.btlz-api.ru${workspace.image}` : '');
                    setWorkspaceId(workspace.id);
                }
            } catch (error) {
                const apiError = error as ApiError;
                showToast(apiError.message, 'error');
            } finally {
                setLoading(false);
            }
        };

        fetchWorkspaceData();
    }, [params.slug, showToast]);

    const handleSaveChanges = async () => {
        if (!workspaceId) {
            showToast('Ошибка: ID пространства не найден', 'error');
            return;
        }

        try {
            setLoading(true);
            await updateWorkspace<Workspace>(workspaceId, {
                name: spaceName,
                description: spaceDescription
            });
            showToast('Настройки успешно обновлены', 'access');
            setIsEditing(false);
        } catch (error) {
            const apiError = error as ApiError;
            showToast(apiError.message, 'error');
        } finally {
            setLoading(false);
        }
    };

    const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file && workspaceId) {
            // Проверка типа файла
            const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
            if (!allowedTypes.includes(file.type)) {
                showToast('Недопустимый формат файла. Разрешены только jpg, jpeg, png, gif', 'error');
                return;
            }

            // Проверка размера файла (5MB)
            if (file.size > 5 * 1024 * 1024) {
                showToast('Размер файла превышает 5MB', 'error');
                return;
            }

            try {
                setLoading(true);
                const response = await uploadWorkspaceImage<Workspace>(workspaceId, file);
                setSpacePhoto(response.image ? `${'https://system10x.btlz-api.ru'}${response.image}` : '');
                showToast('Изображение успешно обновлено', 'access');
            } catch (error) {
                const apiError = error as ApiError;
                showToast(apiError.message, 'error');
            } finally {
                setLoading(false);
            }
        }
    };

    const handleAddToken = () => {
        // TODO: Add token to API
        const newToken = {
            id: mockTokens.length + 1,
            name: `${selectedMarketplace} ${selectedTokenType}`,
            token: tokenValue,
            status: 'active'
        };
        mockTokens.push(newToken);
        setIsAddTokenModalOpen(false);
        setSelectedMarketplace('');
        setSelectedTokenType('');
        setTokenValue('');
    };

    const handleAddUser = () => {
        const newUser = {
            id: mockUsers.length + 1,
            name: newUserName,
            email: newUserEmail,
            role: newUserRole.toLowerCase().replace(' ', '_'),
            status: 'active'
        };
        mockUsers.push(newUser);
        setIsAddUserModalOpen(false);
        setNewUserName('');
        setNewUserEmail('');
        setNewUserRole('');
    };

    const handleDeleteToken = (tokenId: number) => {
        setTokenToDelete(tokenId);
        setIsDeleteTokenModalOpen(true);
    };

    const confirmDeleteToken = () => {
        if (tokenToDelete) {
            const index = mockTokens.findIndex(token => token.id === tokenToDelete);
            if (index !== -1) {
                mockTokens.splice(index, 1);
            }
        }
        setIsDeleteTokenModalOpen(false);
        setTokenToDelete(null);
    };

    const handleDeleteUser = (userId: number) => {
        setUserToDelete(userId);
        setIsDeleteUserModalOpen(true);
    };

    const confirmDeleteUser = () => {
        if (userToDelete) {
            const index = mockUsers.findIndex(user => user.id === userToDelete);
            if (index !== -1) {
                mockUsers.splice(index, 1);
            }
        }
        setIsDeleteUserModalOpen(false);
        setUserToDelete(null);
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    return (
        <>
            <Sidebar />
            <div className="p-4 ml-11 mt-20">
                <div className="flex flex-col gap-4 mb-4">
                    <h1 className="text-2xl ml-9 font-semibold">
                        Настройки пространства
                    </h1>

                    {/* Блок с фото и названием */}
                    <div className="ml-5 bg-white rounded-lg shadow-sm p-6 mb-8">
                        <div className="flex items-center gap-8">
                            <div className="relative w-32 h-32">
                                {spacePhoto ? (
                                    <Image
                                        src={spacePhoto}
                                        alt={spaceName}
                                        fill
                                        className="object-cover rounded-lg"
                                        unoptimized
                                    />
                                ) : (
                                    <SpaceImagePlaceholder/>
                                )}
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handlePhotoChange}
                                    className="hidden"
                                    id="photo-upload"
                                />
                                <label
                                    htmlFor="photo-upload"
                                    className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 hover:opacity-100 transition-opacity rounded-lg cursor-pointer"
                                >
                                    <Edit2 className="w-6 h-6 text-white"/>
                                </label>
                            </div>
                            <div className="flex-1">
                                {isEditing ? (
                                    <div className="w-1/2 space-y-4">
                                        <Input
                                            value={spaceName}
                                            onChange={(e) => setSpaceName(e.target.value)}
                                            label="Название пространства"
                                        />
                                        <Input
                                            value={spaceDescription}
                                            onChange={(e) => setSpaceDescription(e.target.value)}
                                            label="Описание пространства"
                                        />
                                        <div className="flex gap-2">
                                            <Button
                                                onClick={() => setIsEditing(false)}
                                                variant="outline"
                                            >
                                                Отмена
                                            </Button>
                                            <Button
                                                onClick={handleSaveChanges}
                                                variant="primary"
                                                disabled={loading}
                                            >
                                                {loading ? 'Сохранение...' : 'Сохранить'}
                                            </Button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="w-full space-y-2">
                                        <h2 className="text-xl font-medium text-gray-900">{spaceName}</h2>
                                        <p className="text-gray-600">{spaceDescription}</p>
                                        <Button
                                            onClick={() => setIsEditing(true)}
                                            variant="ghost"
                                            className="flex justify-between max-w-[200px] text-gray-500 hover:text-gray-700"
                                        >
                                            <Edit2 className="w-4 h-4 mr-2"/>
                                            Изменить настройки
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Блок с токенами */}
                    <div className="ml-5 bg-white rounded-lg shadow-sm p-6 mb-8">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-lg font-medium text-gray-900">Токены API</h2>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setIsAddTokenModalOpen(true)}
                            >
                                Добавить токен
                            </Button>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead>
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Название
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Токен
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Статус
                                    </th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Действия
                                    </th>
                                </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                {mockTokens.map((token) => (
                                    <tr key={token.id}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                            {token.name}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {token.token}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span
                                                className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                                    token.status === 'active'
                                                        ? 'bg-green-100 text-green-800'
                                                        : 'bg-red-100 text-red-800'
                                                }`}>
                                                {token.status === 'active' ? 'Активен' : 'Неактивен'}
                                            </span>
                                        </td>
                                        <td className="flex justify-end px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <Button variant="ghost" size="sm" className="max-w-10 text-gray-500 hover:text-gray-700">
                                                <Edit2 className="w-4 h-4"/>
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="max-w-10 text-red-500 hover:text-red-700"
                                                onClick={() => handleDeleteToken(token.id)}
                                            >
                                                <Trash2 className="w-4 h-4"/>
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Блок с пользователями */}
                    <div className="ml-5 bg-white rounded-lg shadow-sm p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-lg font-medium text-gray-900">Пользователи</h2>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setIsAddUserModalOpen(true)}
                            >
                                <UserPlus className="w-4 h-4 mr-2"/>
                                Добавить пользователя
                            </Button>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead>
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Имя
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Email
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Роль
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Статус
                                    </th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Действия
                                    </th>
                                </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                {mockUsers.map((user) => (
                                    <tr key={user.id}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                            {user.name}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {user.email}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {user.role === 'admin' ? 'Администратор' :
                                                user.role === 'manager' ? 'Менеджер' : 'Наблюдатель'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span
                                                className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                                    user.status === 'active'
                                                        ? 'bg-green-100 text-green-800'
                                                        : 'bg-red-100 text-red-800'
                                                }`}>
                                                {user.status === 'active' ? 'Активен' : 'Неактивен'}
                                            </span>
                                        </td>
                                        <td className="flex justify-end px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <Button variant="ghost" size="sm" className="max-w-10 text-gray-500 hover:text-gray-700">
                                                <Edit2 className="w-4 h-4"/>
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="max-w-10 text-red-500 hover:text-red-700"
                                                onClick={() => handleDeleteUser(user.id)}
                                            >
                                                <Trash2 className="w-4 h-4"/>
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <Modal
                    isOpen={isAddTokenModalOpen}
                    onClose={() => setIsAddTokenModalOpen(false)}
                    title="Добавить токен"
                >
                    <div className="space-y-4">
                        <div className="flex gap-2">
                            <Select
                                value={selectedMarketplace}
                                onChange={(value) => {
                                    setSelectedMarketplace(value);
                                    setSelectedTokenType('');
                                }}
                                options={MARKETPLACE_OPTIONS}
                                placeholder="Выберите маркетплейс"
                            />
                            {selectedMarketplace && (
                                <Select
                                    value={selectedTokenType}
                                    onChange={setSelectedTokenType}
                                    options={TOKEN_TYPE_OPTIONS[selectedMarketplace as keyof typeof TOKEN_TYPE_OPTIONS]}
                                    placeholder="Выберите тип токена"
                                />
                            )}
                            {selectedTokenType && (
                                <Input
                                    value={tokenValue}
                                    onChange={(e) => setTokenValue(e.target.value)}
                                    label="Значение токена"
                                    placeholder="Введите значение токена"
                                />
                            )}
                        </div>
                        <div className="flex justify-end gap-2 mt-6">
                            <Button
                                variant="outline"
                                onClick={() => setIsAddTokenModalOpen(false)}
                            >
                                Отмена
                            </Button>
                            <Button
                                variant="primary"
                                onClick={handleAddToken}
                                disabled={!selectedMarketplace || !selectedTokenType || !tokenValue}
                            >
                                Добавить
                            </Button>
                        </div>
                    </div>
                </Modal>

                <Modal
                    isOpen={isAddUserModalOpen}
                    onClose={() => setIsAddUserModalOpen(false)}
                    title="Добавить пользователя"
                >
                    <div className="space-y-4">
                        <Input
                            value={newUserName}
                            onChange={(e) => setNewUserName(e.target.value)}
                            label="Имя пользователя"
                            placeholder="Введите имя пользователя"
                        />
                        <Input
                            value={newUserEmail}
                            onChange={(e) => setNewUserEmail(e.target.value)}
                            label="Email"
                            placeholder="Введите email пользователя"
                            type="email"
                        />
                        <Select
                            value={newUserRole}
                            onChange={setNewUserRole}
                            options={ROLE_OPTIONS}
                            placeholder="Выберите роль"
                        />
                        <div className="flex justify-end gap-2 mt-6">
                            <Button
                                variant="outline"
                                onClick={() => setIsAddUserModalOpen(false)}
                            >
                                Отмена
                            </Button>
                            <Button
                                variant="primary"
                                onClick={handleAddUser}
                                disabled={!newUserName || !newUserEmail || !newUserRole}
                            >
                                Добавить
                            </Button>
                        </div>
                    </div>
                </Modal>

                <Modal
                    isOpen={isDeleteTokenModalOpen}
                    onClose={() => setIsDeleteTokenModalOpen(false)}
                    title="Удалить токен"
                >
                    <div className="space-y-4">
                        <p className="text-gray-600">
                            Вы уверены, что хотите удалить этот токен? Это действие нельзя отменить.
                        </p>
                        <div className="flex justify-end gap-2 mt-6">
                            <Button
                                variant="outline"
                                onClick={() => setIsDeleteTokenModalOpen(false)}
                            >
                                Отмена
                            </Button>
                            <Button
                                variant="primary"
                                onClick={confirmDeleteToken}
                                className="bg-red-500 hover:bg-red-600"
                            >
                                Удалить
                            </Button>
                        </div>
                    </div>
                </Modal>

                <Modal
                    isOpen={isDeleteUserModalOpen}
                    onClose={() => setIsDeleteUserModalOpen(false)}
                    title="Удалить пользователя"
                >
                    <div className="space-y-4">
                        <p className="text-gray-600">
                            Вы уверены, что хотите удалить этого пользователя? Это действие нельзя отменить.
                        </p>
                        <div className="flex justify-end gap-2 mt-6">
                            <Button
                                variant="outline"
                                onClick={() => setIsDeleteUserModalOpen(false)}
                            >
                                Отмена
                            </Button>
                            <Button
                                variant="primary"
                                onClick={confirmDeleteUser}
                                className="bg-red-500 hover:bg-red-600"
                            >
                                Удалить
                            </Button>
                        </div>
                    </div>
                </Modal>
            </div>
        </>
    );
}