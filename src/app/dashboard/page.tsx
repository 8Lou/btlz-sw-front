'use client'
import {useRouter} from "next/navigation";
import {routes} from "@/routes/routes";
import {useAuth} from "@/contexts/AuthContext";
import SpaceCard from "@/shared/ui/space-card/SpaceCard";
import SpaceCardView from "@/shared/ui/space-card/SpaceCardView";
import Modal from "@/shared/ui/modal/Modal";
import {useState, useEffect, useCallback} from "react";
import Button from "@/shared/ui/button/Button";
import {Plus} from "lucide-react";
import { getWorkspaces, deleteWorkspace } from "@/api/api";
import { useToast } from "@/hooks/ToastContext";

interface Workspace {
    id: number;
    name: string;
    description: string;
    slug: string;
    image: string | null;
    ownerId: number;
    createdAt: string;
    updatedAt: string;
    wbTokens: unknown[];
    ozonTokens: unknown[];
}

interface WorkspacesResponse {
    message: string;
    success: boolean;
    data: Workspace[];
}

interface ApiError {
    message: string;
}

interface ErrorWithStatusCode {
    statusCode: number;
}

export default function DashboardPage() {
    const router = useRouter();
    const {isAuth, isLoading, setLogout} = useAuth();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
    const [loading, setLoading] = useState(false);
    const { showToast } = useToast();

    useEffect(() => {
        if (!isLoading && !isAuth) {
            router.push(routes.LOGIN);
        }
    }, [isLoading, isAuth, router]);

    const fetchWorkspaces = useCallback(async () => {
        try {
            setLoading(true);
            const response = await getWorkspaces<WorkspacesResponse>();
            
            if (response?.data) {
                setWorkspaces(response.data);
            } else {
                setWorkspaces([]);
            }
        } catch (error) {
            const apiError = error as ApiError;
            setWorkspaces([]);
            if (
                (typeof error === 'object' && error !== null && 'statusCode' in error && (error as ErrorWithStatusCode).statusCode === 401) ||
                (typeof apiError.message === 'string' && apiError.message.toLowerCase().includes('unauthorized'))
            ) {
                setLogout();
                return router.push(routes.LOGIN);
            }
            showToast(`Ошибка при загрузке пространств: ${apiError.message}`, 'error');
        } finally {
            setLoading(false);
        }
    }, [showToast]);

    useEffect(() => {
        if (isAuth && !loading) {
            fetchWorkspaces();
        }
    }, [isAuth]);

    const handleDeleteWorkspace = async (slug: string) => {
        try {
            await deleteWorkspace<{ message: string }>(slug);
            showToast('Пространство успешно удалено', 'access');
            fetchWorkspaces();
        } catch (error) {
            const apiError = error as ApiError;
            showToast(`Ошибка при удалении пространства: ${apiError.message}`, 'error');
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    if (!isAuth) {
        return null;
    }

    const handleWorkspaceCreated = () => {
        setIsModalOpen(false);
        fetchWorkspaces();
    };

    return (
        <div className="mt-14 min-h-screen px-4 py-8">
            <div className="max-w-7xl mx-auto">
                {workspaces.length !== 0 && <div className="flex justify-end items-center mb-8">
                    <Button
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center gap-2"
                    >
                        <Plus size={20}/>
                        Добавить пространство
                    </Button>
                </div>}
                {loading ? (
                    <div className="flex justify-center items-center h-64">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
                    </div>
                ) : workspaces.length === 0 ? (
                    <div className="mt-64 flex flex-col items-center justify-center h-full text-gray-500">
                        <p className="text-lg mb-4">У вас пока нет рабочих пространств</p>
                        <Button
                            onClick={() => setIsModalOpen(true)}
                            className="flex items-center gap-2"
                        >
                            <Plus size={20}/>
                            Создать первое пространство
                        </Button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {workspaces.map(workspace => (
                            <SpaceCardView
                                key={workspace.id}
                                id={String(workspace.id)}
                                name={workspace.name}
                                photoUrl={workspace.image ? `https://system10x.btlz-api.ru${workspace.image}` : ''}
                                onDelete={handleDeleteWorkspace}
                            />
                        ))}
                    </div>
                )}
            </div>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Добавить пространство"
            >
                <SpaceCard onSuccess={handleWorkspaceCreated}/>
            </Modal>
        </div>
    )
}
