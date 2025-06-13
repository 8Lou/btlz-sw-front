'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { resetPassword } from '@/api/api';
import { useToast } from '@/hooks/ToastContext';
import { routes } from '@/routes/routes';
import Button from '@/shared/ui/button/Button';
import Input from '@/shared/ui/input/Input';
import Spinner from "@/shared/ui/spinner/Spinner";

function ResetPasswordContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { showToast } = useToast();
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [isReset, setIsReset] = useState(false);

    const token = searchParams.get('token');

    useEffect(() => {
        if (!token) {
            showToast('Токен сброса пароля не найден', 'error');
            router.push(routes.LOGIN);
        }
    }, [token, router, showToast]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!token) {
            showToast('Токен сброса пароля не найден', 'error');
            return;
        }

        if (password.length < 6) {
            showToast('Пароль должен содержать минимум 6 символов', 'error');
            return;
        }

        if (password !== confirmPassword) {
            showToast('Пароли не совпадают', 'error');
            return;
        }

        try {
            setLoading(true);
            await resetPassword<{ message: string }>(token, password);
            setIsReset(true);
            showToast('Пароль успешно изменен', 'access');
            setTimeout(() => {
                router.push(routes.LOGIN);
            }, 2000);
        } catch (error) {
            showToast(error instanceof Error ? error.message : 'Ошибка при сбросе пароля', 'error');
        } finally {
            setLoading(false);
        }
    };

    if (!token) {
        return null;
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
                <h1 className="text-2xl font-semibold text-gray-800 mb-6 text-center">
                    Сброс пароля
                </h1>
                
                {isReset ? (
                    <div className="text-center">
                        <p className="text-gray-600 mb-6">
                            Ваш пароль успешно изменен. Сейчас вы будете перенаправлены на страницу входа.
                        </p>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <Input
                                type="password"
                                label="Новый пароль"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Введите новый пароль"
                                required
                                togglePassword={true}
                            />
                        </div>

                        <div>
                            <Input
                                type="password"
                                label="Подтвердите пароль"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="Повторите новый пароль"
                                required
                                togglePassword={true}
                            />
                        </div>

                        <Button
                            type="submit"
                            className="w-full"
                            disabled={loading}
                        >
                            {loading ? <Spinner/> : 'Сохранить новый пароль'}
                        </Button>
                    </form>
                )}
            </div>
        </div>
    );
}

export default function ResetPassword() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center bg-gray-100">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            </div>
        }>
            <ResetPasswordContent />
        </Suspense>
    );
}
