'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { requestPasswordReset } from '@/api/api';
import { useToast } from '@/hooks/ToastContext';
import { routes } from '@/routes/routes';
import Button from '@/shared/ui/button/Button';
import Input from '@/shared/ui/input/Input';
import Link from 'next/link';
import Spinner from "@/shared/ui/spinner/Spinner";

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
        <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
                <h1 className="text-2xl font-semibold text-gray-800 mb-6 text-center">
                    Восстановление пароля
                </h1>
                
                {isSubmitted ? (
                    <div className="text-center">
                        <p className="text-gray-600 mb-6">
                            Мы отправили инструкции по восстановлению пароля на ваш email.
                            Пожалуйста, проверьте вашу почту.
                        </p>
                        <Button
                            onClick={() => router.push(routes.LOGIN)}
                            className="w-full"
                        >
                            Вернуться на страницу входа
                        </Button>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <Input
                                type="email"
                                label="Email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Введите ваш email"
                                required
                            />
                        </div>

                        <Button
                            type="submit"
                            className="w-full"
                            disabled={loading}
                        >
                            {loading ? <Spinner size="8" color="white" /> : 'Восстановить пароль'}
                        </Button>

                        <div className="text-center">
                            <Link 
                                href={routes.LOGIN}
                                className="text-blue-500 hover:text-blue-600 text-sm"
                            >
                                Вернуться на страницу входа
                            </Link>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
} 