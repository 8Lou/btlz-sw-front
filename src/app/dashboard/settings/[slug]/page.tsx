'use client';

import React, {useState, useEffect} from 'react';
import Image from 'next/image';
import {Edit2, Trash2, UserPlus, AlertTriangle, FileCode2} from 'lucide-react';
import Button from '@/shared/ui/button/Button';
import Input from '@/shared/ui/input/Input';
import SpaceImagePlaceholder from "@/shared/ui/space-card/SpaceImagePlaceholder";
import Modal from "@/shared/ui/modal/Modal";
import {Select} from "@/shared/ui/select/Select";
import {useParams, useRouter} from 'next/navigation';
import {
    updateWorkspace,
    uploadWorkspaceImage,
    getWorkspaceBySlug,
    addWbCabinetToken,
    deleteWbCabinetToken
} from '@/api/api';
import {useToast} from '@/hooks/ToastContext';
import Sidebar from "@/components/Sidebar";
import Spinner from "@/shared/ui/spinner/Spinner";
import slugify from "slugify";
import {routes} from "@/routes/routes";
import {useAuthRedirect} from "@/hooks/useAuthRedirect";

// Моковые данные для пользователей
const mockUsers = [
    {id: 1, name: 'Иван Иванов', email: 'ivan@example.com', role: 'admin', status: 'active'},
    {id: 2, name: 'Петр Петров', email: 'petr@example.com', role: 'manager', status: 'active'},
    {id: 3, name: 'Анна Сидорова', email: 'anna@example.com', role: 'viewer', status: 'inactive'},
];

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
    wbCabinet?: WbToken[];
}

interface ApiError {
    message: string;
}

interface WorkspaceResponse {
    success: boolean;
    message: string;
    data: Workspace;
}

interface WbToken {
    sid: string;
    name: string;
    tradeMark: string;
    status: string;
}

export default function SettingsPage() {
    const params = useParams();
    const router = useRouter();
    const {isLoading} = useAuthRedirect();
    const {showToast} = useToast();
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
    const [tokenValue, setTokenValue] = useState('');
    const [newUserName, setNewUserName] = useState('');
    const [newUserEmail, setNewUserEmail] = useState('');
    const [newUserRole, setNewUserRole] = useState('');
    const [tokenToDelete, setTokenToDelete] = useState<string | null>(null);
    const [userToDelete, setUserToDelete] = useState<number | null>(null);
    const slug = params?.slug;
    const [isSaving, setIsSaving] = useState(false);
    const [justUpdated, setJustUpdated] = useState(false);
    const [notFound, setNotFound] = useState(false);
    const [wbTokens, setWbTokens] = useState<WbToken[]>([]);

    useEffect(() => {
        if (isSaving) return;
        let retryTimeout: NodeJS.Timeout | null = null;
        const fetchWorkspaceData = async () => {
            if (!slug) return;
            try {
                setLoading(true);
                const workspace = await getWorkspaceBySlug<WorkspaceResponse>(slug);
                setSpaceName(workspace.data.name);
                setSpaceDescription(workspace.data.description);
                setSpacePhoto(workspace.data.image ? process.env.NEXT_PUBLIC_API_URL + workspace.data.image : '');
                setWorkspaceId(workspace.data.id);
                setJustUpdated(false);
                if (justUpdated) {
                    const url = new URL(window.location.href);
                    url.searchParams.delete('justUpdated');
                    window.history.replaceState({}, '', url.pathname);
                }
                setWbTokens(workspace.data.wbCabinet || []);
            } catch (error) {
                if (justUpdated) {
                    retryTimeout = setTimeout(fetchWorkspaceData, 1000);
                    const apiError = error as ApiError;
                    showToast(apiError.message, 'error');
                    return router.push(routes.DASHBOARD);
                } else {
                    setNotFound(true);
                }
            } finally {
                setLoading(false);
            }
        };

        fetchWorkspaceData();
        return () => {
            if (retryTimeout) clearTimeout(retryTimeout);
        };
    }, [slug, showToast, justUpdated, isSaving, router]);

    const handleSaveChanges = async () => {
        if (!slug) {
            showToast('Ошибка: пространство не найдено', 'error');
            return;
        }

        try {
            setIsSaving(true);
            setLoading(true);
            await updateWorkspace<Workspace>(slug, {
                name: spaceName,
                description: spaceDescription
            });
            const newSlug = slugify(spaceName, {
                lower: true,
                strict: true,
                locale: 'ru',
            });
            showToast('Настройки успешно обновлены', 'access');
            setIsEditing(false);
            return router.push(routes.SPACE_SETTINGS(newSlug));
        } catch (error) {
            const apiError = error as ApiError;
            showToast(apiError.message, 'error');
        } finally {
            setLoading(false);
            setIsSaving(false);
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
                const response = await uploadWorkspaceImage<Workspace>(slug, file);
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

    const handleAddToken = async () => {
        if (!tokenValue || !slug) return;
        try {
            setLoading(true);
            const newCabinet = await addWbCabinetToken(tokenValue, slug);
            setWbTokens(prev => [...prev, newCabinet]);
            showToast('Токен успешно добавлен', 'access');
            setIsAddTokenModalOpen(false);
            setTokenValue('');
        } catch (error) {
            showToast(error instanceof Error ? error.message : 'Ошибка', 'error');
        } finally {
            setLoading(false);
        }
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

    const handleDeleteToken = async (sid: string) => {
        try {
            setLoading(true);
            await deleteWbCabinetToken(sid);
            setWbTokens(prev => prev.filter(token => token.sid !== sid));
            showToast('Токен успешно удалён', 'access');
        } catch (error) {
            showToast(error instanceof Error ? error.message : 'Ошибка', 'error');
        } finally {
            setLoading(false);
        }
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

    const visibleWbTokens = wbTokens.filter(token => token.status !== 'UNKNOWN');

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Spinner size="6" color="blue-500" />
            </div>
        );
    }

    if (notFound) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
                <div className="flex flex-col items-center gap-4 p-8 bg-white rounded-lg shadow-md">
                    <AlertTriangle className="w-12 h-12 text-yellow-500"/>
                    <div className="text-2xl font-semibold text-gray-700">Рабочее пространство не найдено</div>
                    <div className="text-gray-500 mb-4">Возможно, оно было удалено или вы ошиблись адресом.</div>
                    <button
                        onClick={() => router.push(routes.DASHBOARD)}
                        className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
                    >
                        На главную
                    </button>
                </div>
            </div>
        );
    }

    return (
        <>
            <Sidebar/>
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
                                                {loading ? <Spinner size="6" color="white" /> : 'Сохранить'}
                                            </Button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="w-full space-y-2">
                                        <h2 className="max-w-96 text-xl font-medium text-gray-900 flex justify-start">{loading ? <Spinner size="6" color="blue-500" /> : spaceName}</h2>
                                        <p className="max-w-96 text-gray-600 flex justify-start">{loading ? <Spinner size="4" color="gray-300" /> :spaceDescription}</p>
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
                                <FileCode2 size={16} />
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
                                        Торговая марка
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
                                {visibleWbTokens.map((token) => (
                                    <tr key={token.sid}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                            {token.name}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {token.tradeMark}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span
                                                className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                                    token.status === 'ACTIVE'
                                                        ? 'bg-green-100 text-green-800'
                                                        : token.status === 'INVALID'
                                                            ? 'bg-red-100 text-red-800'
                                                            : token.status === 'REVOKED'
                                                                ? 'bg-gray-200 text-gray-400'
                                                                : token.status === 'EXPIRED'
                                                                    ? 'bg-yellow-100 text-yellow-800'
                                                                    : 'bg-gray-100 text-gray-500'
                                                }`}>
                                                {token.status === 'ACTIVE' && 'Активен'}
                                                {token.status === 'INVALID' && 'Недействителен'}
                                                {token.status === 'REVOKED' && 'Отозван'}
                                                {token.status === 'EXPIRED' && 'Истёк'}
                                            </span>
                                        </td>
                                        <td className="flex justify-end px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="max-w-10 text-red-500 hover:text-red-700"
                                                onClick={() => {
                                                    setTokenToDelete(token.sid);
                                                    setIsDeleteTokenModalOpen(true);
                                                }}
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
                                            <Button variant="ghost" size="sm"
                                                    className="max-w-10 text-gray-500 hover:text-gray-700">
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
                    <div className="space-y-4 w-full">
                        <div className="relative w-full">
                            <label className="block text-sm text-gray-600 mb-1">Значение токена</label>
                            <textarea
                                value={tokenValue}
                                onChange={(e) => setTokenValue(e.target.value)}
                                placeholder="Введите значение токена"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 bg-gray-50 resize-y min-h-[80px]"
                            />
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
                                disabled={!tokenValue}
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
                    onClose={() => {
                        setIsDeleteTokenModalOpen(false);
                        setTokenToDelete(null);
                    }}
                    title="Удалить токен"
                >
                    <div className="space-y-4">
                        <p className="text-gray-600">
                            Вы уверены, что хотите удалить этот токен? Это действие нельзя отменить.
                        </p>
                        <div className="flex justify-end gap-2 mt-6">
                            <Button
                                variant="outline"
                                onClick={() => {
                                    setIsDeleteTokenModalOpen(false);
                                    setTokenToDelete(null);
                                }}
                            >
                                Отмена
                            </Button>
                            <Button
                                variant="primary"
                                onClick={async () => {
                                    if (tokenToDelete) {
                                        await handleDeleteToken(tokenToDelete);
                                        setIsDeleteTokenModalOpen(false);
                                        setTokenToDelete(null);
                                    }
                                }}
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