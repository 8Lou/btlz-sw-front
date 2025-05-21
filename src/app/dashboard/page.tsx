'use client'
import {useRouter} from "next/navigation";
import {routes} from "@/routes/routes";
import {useAuth} from "@/contexts/AuthContext";
import SpaceCard from "@/shared/ui/space-card/SpaceCard";
import SpaceCardView from "@/shared/ui/space-card/SpaceCardView";
import Modal from "@/shared/ui/modal/Modal";
import {useState, useEffect} from "react";
import Button from "@/shared/ui/button/Button";
import {Plus} from "lucide-react";
import {Space, getSpaces, saveSpace, deleteSpace, updateSpace} from "@/shared/mocks/spaces";

export default function DashboardPage() {
    const router = useRouter();
    const {isAuth, isLoading} = useAuth();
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
            const newSpace: Space = {
                id: Date.now().toString(),
                name: data.spaceName,
                photoUrl: data.spacePhoto ? await convertFileToBase64(data.spacePhoto) : '',
                ozonToken: data.ozonToken,
                wbToken: data.wbToken,
            };

            saveSpace(newSpace);
            setSpaces(prev => [...prev, newSpace]);
            setIsModalOpen(false);
        } catch (error) {
            console.error('Error creating space:', error);
        }
    };

    const handleDeleteSpace = (id: string) => {
        deleteSpace(id);
        setSpaces(prev => prev.filter(space => space.id !== id));
    };

    const handleUpdateSpace = async (id: string, data: {
        ozonToken: string;
        wbToken: string;
        spaceName: string;
        spacePhoto: File | null;
    }) => {
        try {
            const existingSpace = spaces.find(space => space.id === id);
            if (!existingSpace) return;

            const updatedSpace: Space = {
                ...existingSpace,
                name: data.spaceName,
                ozonToken: data.ozonToken,
                wbToken: data.wbToken,
                photoUrl: data.spacePhoto ? await convertFileToBase64(data.spacePhoto) : existingSpace.photoUrl,
            };

            updateSpace(updatedSpace);
            setSpaces(prev => prev.map(space => 
                space.id === id ? updatedSpace : space
            ));
        } catch (error) {
            console.error('Error updating space:', error);
        }
    };

    const convertFileToBase64 = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    };

    return (
        <div className="mt-14 min-h-screen px-4 py-8">
            <div className="max-w-7xl mx-auto">
                <div className="flex justify-end items-center mb-8">
                    <Button
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center gap-2"
                    >
                        <Plus size={20}/>
                        Добавить пространство
                    </Button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {spaces.map(space => (
                        <SpaceCardView
                            key={space.id}
                            id={space.id}
                            name={space.name}
                            photoUrl={space.photoUrl}
                            ozonToken={space.ozonToken}
                            wbToken={space.wbToken}
                            onDelete={handleDeleteSpace}
                            onUpdate={handleUpdateSpace}
                        />
                    ))}
                </div>
            </div>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Добавить пространство"
            >
                <SpaceCard onSubmit={handleSpaceSubmit}/>
            </Modal>
        </div>
    )
}
