'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {auth} from "@/api/api";
import {useToast} from "@/hooks/ToastContext";
import {routes} from "@/routes/routes";
import {useAuth} from "@/contexts/AuthContext";
import Spinner from "@/shared/ui/spinner/Spinner";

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
                    <div>
                        <label className="block text-sm text-gray-600 mb-1">Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 bg-gray-50"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm text-gray-600 mb-1">Пароль</label>
                        <input
                            type="password"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 bg-gray-50"
                            required
                        />
                    </div>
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
                            className="text-blue-500 hover:underline"
                            onClick={() => router.push('/reset-password')}
                        >
                            Восстановить
                        </button>
                    </p>
                    <p>
                        Нет аккаунта?{' '}
                        <button
                            type="button"
                            className="text-blue-500 hover:underline"
                            onClick={() => router.push('/register')}
                        >
                            Зарегистрируйтесь
                        </button>
                    </p>
                </div>
            </motion.div>
        </div>
    );
}
