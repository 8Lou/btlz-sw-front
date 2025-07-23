'use client';

import React, {useState, useEffect} from 'react';
import {Edit2, Trash2, UserPlus, AlertTriangle, FileCode2} from 'lucide-react';
import Button from '@/shared/ui/button/Button';
import Input from '@/shared/ui/input/Input';
import Modal from "@/shared/ui/modal/Modal";
import {Select} from "@/shared/ui/select/Select";
import {useParams, useRouter} from 'next/navigation';
import {
    getWorkspaceByID,
    addWbCabinetToken,
    deleteWbCabinetToken
} from '@/api/api';
import {useToast} from '@/hooks/ToastContext';
import Sidebar from "@/components/Sidebar";
import Spinner from "@/shared/ui/spinner/Spinner";
import {routes} from "@/routes/routes";
import {useAuthRedirect} from "@/hooks/useAuthRedirect";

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

// Заменяю тип TokenStatus на enum
enum TokenStatus {
  ACTIVE = 'ACTIVE',
  INVALID = 'INVALID',
  REVOKED = 'REVOKED',
  EXPIRED = 'EXPIRED',
  UNKNOWN = 'UNKNOWN',
}

interface WbToken {
    sid: string;
    name: string;
    tradeMark: string;
    status: TokenStatus;
}

export default function SettingsPage() {
    const params = useParams();
    const router = useRouter();
    const {isLoading} = useAuthRedirect();
    const {showToast} = useToast();
    const [loading, setLoading] = useState(true);
    const [, setWorkspaceId] = useState<number | null>(null);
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
    const id = params?.id;
    const [isSaving, ] = useState(false);
    const [justUpdated, setJustUpdated] = useState(false);
    const [notFound, setNotFound] = useState(false);
    const [wbTokens, setWbTokens] = useState<WbToken[]>([]);
    const [isTokensLoading, setIsTokensLoading] = useState(true);
    const [tokensChanged, setTokensChanged] = useState(0);

    useEffect(() => {
        if (isSaving) return;
        let retryTimeout: NodeJS.Timeout | null = null;
        const fetchWorkspaceData = async () => {
            if (!id) return;
            try {
                setIsTokensLoading(true);
                setLoading(true);
                const workspace = await getWorkspaceByID<WorkspaceResponse>(id);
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
                setIsTokensLoading(false);
            }
        };

        fetchWorkspaceData();
        return () => {
            if (retryTimeout) clearTimeout(retryTimeout);
        };
    }, [id, justUpdated, isSaving, router, tokensChanged]);

    const handleAddToken = async () => {
        if (!tokenValue || !id) return;
        try {
            setLoading(true);
            await addWbCabinetToken(tokenValue, id);
            showToast('Токен успешно добавлен', 'access');
            setIsAddTokenModalOpen(false);
            setTokenValue('');
            setTokensChanged(prev => prev + 1);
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
            showToast('Токен успешно деактивирован', 'access');
            setTokensChanged(prev => prev + 1);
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

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Spinner size="8" color="blue-500" />
            </div>
        );
    }

    // TODO сделать страницу 404 и 500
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
            <div className="p-4 ml-11 mt-24">
                <div className="flex flex-col gap-4 mb-4">
                    <h1 className="text-2xl ml-9 font-semibold">
                        Настройки
                    </h1>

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
                                {isTokensLoading ? (
                                   <tr>
                                     <td colSpan={4} className="py-8">
                                       <div className="w-full flex justify-center items-center">
                                         <Spinner size="8" color="blue-500" />
                                       </div>
                                     </td>
                                   </tr>
                                 ) : wbTokens.map((token) => (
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
                                                    token.status === TokenStatus.ACTIVE
                                                        ? 'bg-green-100 text-green-800'
                                                        : token.status === TokenStatus.INVALID
                                                            ? 'bg-red-100 text-red-800'
                                                            : token.status === TokenStatus.REVOKED
                                                                ? 'bg-gray-200 text-gray-400'
                                                                : token.status === TokenStatus.EXPIRED
                                                                    ? 'bg-yellow-100 text-yellow-800'
                                                                    : token.status === TokenStatus.UNKNOWN
                                                                        ? 'bg-neutral-200 text-neutral-500'
                                                                        : 'bg-gray-100 text-gray-500'
                                                }`}>
                                                {token.status === TokenStatus.ACTIVE && 'Активен'}
                                                {token.status === TokenStatus.INVALID && 'Недействителен'}
                                                {token.status === TokenStatus.REVOKED && 'Отозван'}
                                                {token.status === TokenStatus.EXPIRED && 'Истёк'}
                                                {token.status === TokenStatus.UNKNOWN && 'Деактивирован'}
                                            </span>
                                        </td>
                                        <td className="flex justify-end px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className={`max-w-10 ${token.status === TokenStatus.UNKNOWN ? 'text-gray-500 hover:text-gray-700' : 'text-red-500 hover:text-red-700'}`}
                                                onClick={() => {
                                                    setTokenToDelete(token.sid);
                                                    setIsDeleteTokenModalOpen(true);
                                                }}
                                                disabled={token.status === TokenStatus.UNKNOWN}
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
                                onChange={(e) => setTokenValue(e.target.value.replace(/[\s\.]/g, ""))}
                                onKeyDown={(e) => {
                                    if (e.key === " " || e.key === ".") {
                                        e.preventDefault();
                                    }
                                }}
                                onPaste={(e) => {
                                    e.preventDefault();
                                    const text = e.clipboardData.getData("text").replace(/[\s\.]/g, "");
                                    setTokenValue(tokenValue + text);
                                }}
                                autoCorrect="off"
                                autoCapitalize="off"
                                spellCheck={false}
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
                                {loading ? <Spinner size="8" color="white"/> : 'Добавить'}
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
                    title="Деактивировать токен"
                >
                    <div className="space-y-4">
                        <p className="text-gray-600">
                            Вы уверены, что хотите деактивировать этот токен? Это действие нельзя отменить.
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
                                Деактивировать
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