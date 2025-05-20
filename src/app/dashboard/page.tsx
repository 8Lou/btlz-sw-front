'use client'
import {useRouter} from "next/navigation";
import {routes} from "@/routes/routes";
import {useAuth} from "@/contexts/AuthContext";
import SpaceCard from "@/shared/ui/space-card/SpaceCard";
import SpaceCardView from "@/shared/ui/space-card/SpaceCardView";
import Modal from "@/shared/ui/modal/Modal";
import { useState, useEffect } from "react";
import Button from "@/shared/ui/button/Button";
import { Plus } from "lucide-react";
import { Space, getSpaces, saveSpace, deleteSpace } from "@/shared/mocks/spaces";
import Link from "next/link";

export default function DashboardPage() {
    const router = useRouter();
    const { isAuth, isLoading } = useAuth();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [spaces, setSpaces] = useState<Space[]>([]);

    useEffect(() => {
        if (!isLoading && !isAuth) {
            router.push(routes.LOGIN);
        }
    }, [isLoading, isAuth, router]);

    useEffect(() => {
        if (isAuth) {
            const savedSpaces = getSpaces();
            setSpaces(savedSpaces);
        }
    }, [isAuth]);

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

    const handleSpaceSubmit = async (data: {
        ozonToken: string;
        wbToken: string;
        spaceName: string;
        spacePhoto: File | null;
    }) => {
        try {
            if (data.spacePhoto) {
                // Конвертируем фото в base64 для хранения
                const reader = new FileReader();
                reader.onloadend = () => {
                    const photoUrl = reader.result as string;
                    
                    const newSpace: Space = {
                        id: Date.now().toString(),
                        name: data.spaceName,
                        photoUrl,
                        ozonToken: data.ozonToken,
                        wbToken: data.wbToken,
                    };

                    saveSpace(newSpace);
                    setSpaces(prev => [...prev, newSpace]);
                    setIsModalOpen(false);
                };
                reader.readAsDataURL(data.spacePhoto);
            }
        } catch (error) {
            console.error('Error creating space:', error);
        }
    };

    const handleDeleteSpace = (id: string) => {
        deleteSpace(id);
        setSpaces(prev => prev.filter(space => space.id !== id));
    };

    return (
        <div className="mt-14 ml-14 min-h-screen px-4 py-8">
            <div className="max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-2xl font-semibold text-gray-800 mb-2">
                            Панель управления
                        </h1>
                        <p className="text-gray-600">
                            10X - CRM система для маркетплейсов
                        </p>
                    </div>
                    <Button
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center gap-2"
                    >
                        <Plus size={20} />
                        Добавить пространство
                    </Button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {spaces.map(space => (
                        <Link href={routes.SALES_FUNNEL}>
                        <SpaceCardView
                            key={space.id}
                            id={space.id}
                            name={space.name}
                            photoUrl={space.photoUrl}
                            ozonToken={space.ozonToken}
                            wbToken={space.wbToken}
                            onDelete={handleDeleteSpace}
                        />
                        </Link>
                        
                    ))}
                </div>
            </div>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Добавить пространство"
            >
                <SpaceCard onSubmit={handleSpaceSubmit} />
            </Modal>
        </div>
    )
}
