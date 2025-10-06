"use client"
import React, {useState} from 'react';
import Button from '@/shared/ui/button/Button';
import {addWbCabinetToken} from '@/api/api';
import {useAuth} from "@/contexts/AuthContext";
import {useAuthRedirect} from "@/hooks/useAuthRedirect";
import Spinner from "@/shared/ui/spinner/Spinner";
import {routes} from "@/routes/routes";
import Textarea from "@/shared/ui/textarea/Textarea";
import Radio from '@/shared/ui/radio/Radio';
import Modal from "@/shared/ui/modal/Modal";
import {useToast} from "@/hooks/ToastContext";
import Logo10X from "../../public/images/icons/Logo10X";


export default function WbWelcome() {
    const {isAuth, isLoading} = useAuthRedirect();
    const {user} = useAuth();
    const [loading, setLoading] = useState(false);
    const [token, setToken] = useState('');
    const [selected, setSelected] = useState('option1');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
    const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
    const {showToast} = useToast();
    const workspaceId = String(user?.workspaceIds?.[0]);

    const startProcess = async () => {
        if (!token || !workspaceId) {
            showToast('Введите токен и убедитесь, что рабочее пространство выбрано', 'error');
            return;
        }

        setLoading(true);
        try {
            await addWbCabinetToken(token, workspaceId);
            showToast('Токен успешно добавлен!', 'access');
            setIsSuccessModalOpen(true);
        } catch (e: unknown) {
            if (e instanceof Error) {
                showToast(e.message, 'error');
            } else {
                showToast('Не удалось добавить токен', 'error');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleOpenVideo = () => {
        setIsSuccessModalOpen(false);
        setIsVideoModalOpen(true);
    };

    const handleSkipToSettings = () => {
        setIsModalOpen(false);
        setIsSuccessModalOpen(false);
        setIsVideoModalOpen(false);
        window.location.href = routes.SPACE_SETTINGS(workspaceId);
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Spinner size="8" color="blue-500"/>
            </div>
        );
    }

    if (!isAuth) return null;

    return (
        <div className="min-h-screen flex">
            <div className="w-1/2 relative flex items-center justify-center overflow-hidden">
                <img
                    src="/images/backgrounds/login_background.png"
                    alt="Welcome Background"
                    className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute top-16 left-16 z-20 flex gap-3 items-center">
                    <Logo10X width={96} height={39}/>
                    <span className="text-logo">
            Автоматизированная система аналитики
          </span>
                </div>
            </div>

            <div className="w-1/2 flex items-center justify-center">
                <div className="w-full max-w-[500px]">
                    <h1 className="text-2xl max-w-[350px] m-auto font-semibold text-gray-800 text-center">
                        Подключение личного кабинета
                    </h1>
                    <div className="mt-16 space-y-4">
                        <div className="flex justify-center gap-4">
                            <Radio
                                id="option1"
                                name="choice"
                                value="option1"
                                label="Wildberries"
                                checked={selected === 'option1'}
                                onChange={e => setSelected(e.target.value)}
                            />
                            <Radio
                                id="option2"
                                name="choice"
                                value="option2"
                                label="OZON"
                                checked={selected === 'option2'}
                                onChange={e => setSelected(e.target.value)}
                                disabled={true}
                            />
                        </div>
                        <Textarea
                            placeholder="Введите токен"
                            value={token}
                            onChange={e => setToken(e.target.value)}
                            rows={4}
                            required
                            onKeyDown={(e) => {
                                if (e.key === ' ' || e.key === 'Tab' || e.key === 'Enter') {
                                    e.preventDefault();
                                }
                            }}
                            onPaste={(e) => {
                                e.preventDefault();
                                const pastedText = e.clipboardData.getData('text/plain').replace(/\s/g, '');
                                setToken(pastedText);
                            }}
                        />
                        <div className="mt-6 text-sm space-y-2 flex items-center gap-2 justify-center">
                            <button
                                onClick={() => setIsModalOpen(true)}
                                className="text-[#762ADA] hover:underline cursor-pointer"
                            >
                                Где его найти?
                            </button>
                        </div>
                        <Button
                            onClick={startProcess}
                            className="max-w-[350px] m-auto mt-16 w-full"
                            size="lg"
                            disabled={loading}
                        >
                            {loading ? <Spinner size="8" color="white"/> : 'Подключить'}
                        </Button>
                    </div>
                </div>
            </div>

            <Modal
                isOpen={isModalOpen}
                size="md"
            >
                <img
                    src="/images/info.png"
                    alt="Welcome Background"
                />
                <Button
                    onClick={() => setIsModalOpen(false)}
                    className="max-w-[300px] m-auto mt-12 mb-6.5 w-full"
                    size="lg"
                    disabled={loading}
                >
                    Все понятно, спасибо!
                </Button>
            </Modal>

            <Modal
                isOpen={isSuccessModalOpen}
                size="md"
            >
                <div className="text-center">
                    <img
                        src="/images/success.png"
                        alt="Success"
                        className="mx-auto mb-12"
                    />
                    <h1 className="text-[#090E1C] text-[32px] font-semibold">
                        Добро пожаловать в 10Х
                    </h1>
                    <p className="max-w-[600px] mt-4 m-auto text-[#4B5675] mb-12 text-base">
                        Для вашего первого визита, мы подготовили небольшой видео ролик,
                        который поможет вам понять принцип работы с системой.
                    </p>
                    <div className="space-y-3 max-w-[300px] m-auto">
                        <Button
                            onClick={handleOpenVideo}
                            className="w-full"
                            size="lg"
                        >
                            Посмотреть ролик
                        </Button>
                        <div
                            onClick={handleSkipToSettings}
                            className="mt-[30px] cursor-pointer w-full text-base text-[#4B5675]"
                        >
                            Пропустить
                        </div>
                    </div>
                </div>
            </Modal>

            <Modal
                isOpen={isVideoModalOpen}
                size="lg"
            >
                <div className="space-y-4">
                    <div className="aspect-video bg-gray-100 rounded-lg flex items-center justify-center">
                        <iframe
                            width="100%"
                            height="315"
                            src="https://www.youtube.com/embed/dQw4w9WgXcQ"
                            title="Обучающий ролик"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                            className="rounded-lg"
                        ></iframe>
                    </div>
                    <Button
                        onClick={handleSkipToSettings}
                        className="max-w-[300px] m-auto w-full"
                        size="lg"
                    >
                        Перейти в настройки
                    </Button>
                </div>
            </Modal>
        </div>
    );
} 