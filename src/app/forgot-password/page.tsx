'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { requestPasswordReset } from '@/api/api';
import { useToast } from '@/hooks/ToastContext';
import { routes } from '@/routes/routes';
import Button from '@/shared/ui/button/Button';
import Link from 'next/link';
import Spinner from "@/shared/ui/spinner/Spinner";
import Input from '@/shared/ui/input/Input';
import Logo10X from "../../../public/images/icons/Logo10X";

export default function ForgotPassword() {
    const router = useRouter();
    const { showToast } = useToast();
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!email.trim()) {
            showToast('Пожалуйста, введите email', 'error');
            return;
        }

        try {
            setLoading(true);
            await requestPasswordReset<{ message: string }>(email);
            setIsSubmitted(true);
            showToast('Инструкции по восстановлению пароля отправлены на ваш email. Пожалуйста, проверьте также папку “Спам” или “Промоакции”, если письмо не пришло в течение нескольких минут', 'access');
        } catch (error) {
            showToast(error instanceof Error ? error.message : 'Ошибка при запросе восстановления пароля', 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex">
            <div className="w-1/2 relative flex items-center justify-center overflow-hidden">
                <img 
                    src="/images/backgrounds/login_background.png"
                    alt="Login Background" 
                    className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute top-16 left-16 z-20 flex gap-3 items-center">
                    <Logo10X width={96} height={39}/>
                    <span className="text-logo">
                        Автоматизированная система аналитики
                    </span>
                </div>
            </div>

            <div className={`w-1/2 flex items-center justify-center max-w-[${isSubmitted ? 550 : 350}px] m-auto`}>
                <div className="w-full max-w-md">
                    <h1 className="text-2xl font-semibold text-gray-800 mb-8 text-center">
                        Восстановление доступа
                    </h1>
                    {!isSubmitted && <div className="text-sm text-center">Введите email, указанный при регистрации</div>}
                    
                    {isSubmitted ? (
                        <div className="text-center">
                            <p className="text-gray-600 mb-6">
                                Мы выслали инструкцию по восстановлению доступа на {email}
                            </p>
                            <Button
                                onClick={() => router.push(routes.LOGIN)}
                                className="mt-16 w-[150px] m-auto justify-center"
                                size="lg"
                            >
                                Ок
                            </Button>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="mt-16 space-y-4">
                            <Input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Email"
                                required
                            />

                            <Button
                                type="submit"
                                className="mt-16 w-full"
                                disabled={loading || !email.trim()}
                                size="lg"
                            >
                                {loading ? <Spinner size="8" color="white" /> : 'Подтвердить'}
                            </Button>

                            <div className="mt-8 text-sm space-y-2 flex items-center gap-2 justify-center">
                                <Link 
                                    href={routes.LOGIN}
                                    className="text-[#762ADA] block"
                                >
                                    Назад
                                </Link>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
} 