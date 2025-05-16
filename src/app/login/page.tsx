'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {auth} from "@/api/api";
import {useToast} from "@/hooks/ToastContext";
import {routes} from "@/routes/routes";
import {useAuth} from "@/contexts/AuthContext";
import Spinner from "@/shared/ui/spinner/Spinner";
import Input from "@/shared/ui/input/Input";

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [password, setPassword] = useState('');
    const router = useRouter();
    const { showToast } = useToast()
    const { login } = useAuth()

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true)
        auth(email, password)
            .then((response) => {
                if (response && typeof response === 'object' && 'accessToken' in response) {
                    const token = (response as { accessToken: string }).accessToken;
                    showToast('Вы успешно авторизовались', 'access');
                    localStorage.setItem('token', token);
                    login();
                    return router.push(routes.DASHBOARD);
                } else {
                    throw new Error('Неверный ответ от сервера');
                }
            })
            .catch((err) => {
                showToast(`Ошибка: ${err.message}`, 'error');
            })
            .finally(() => {
                    setLoading(false);
                });
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
                className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8"
            >
                <h1 className="text-2xl font-semibold text-gray-800 mb-6 text-center">
                    Вход в систему
                </h1>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <Input
                        label="Email"
                        type="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        required
                    />
                    <Input
                        label="Пароль"
                        type="password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        togglePassword={true}
                        required
                    />
                    <button
                        type="submit"
                        className="cursor-pointer w-full py-2 rounded-lg bg-blue-500 text-white hover:bg-blue-600 transition"
                    >
                        {loading ? <Spinner/> : 'Войти'}
                    </button>
                </form>

                <div className="mt-6 text-center text-sm text-gray-600 space-y-2">
                    <p>
                        Забыли пароль?{' '}
                        <button
                            type="button"
                            className="cursor-pointer text-blue-500 hover:underline"
                            onClick={() => router.push(routes.RESET_PASSWORD)}
                        >
                            Восстановить
                        </button>
                    </p>
                    <p>
                        Нет аккаунта?{' '}
                        <button
                            type="button"
                            className="cursor-pointer text-blue-500 hover:underline"
                            onClick={() => router.push(routes.REGISTERATION)}
                        >
                            Зарегистрируйтесь
                        </button>
                    </p>
                </div>
            </motion.div>
        </div>
    );
}
