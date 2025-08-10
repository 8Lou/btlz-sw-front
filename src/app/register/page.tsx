'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import {routes} from "@/routes/routes";
import Input from "@/shared/ui/input/Input";
import Button from "@/shared/ui/button/Button";
import {register} from "@/api/api";
import {useToast} from "@/hooks/ToastContext";
import {ResponseMessage} from "@/shared/types/types";
import Spinner from "@/shared/ui/spinner/Spinner";

export default function RegistrationPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirm, setPasswordConfirm] = useState('');
    const [name, setName] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();
    const { showToast } = useToast()

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true)
        register<ResponseMessage>(email, name, password)
            .then((response) => {
                if (password !== passwordConfirm) {
                    showToast('Пароли не совпадают', 'warning');
                    return;
                }
                if (response.success) {
                    showToast(response.message, 'access');
                    router.push(routes.LOGIN);
                }
                if (!response.success) {
                    showToast(response.message, 'warning');
                }
            })
            .catch((err) => {
                showToast(err.message, 'error');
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
                transition={{ duration: 0.5 }}
                className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8"
            >
                <h1 className="text-2xl font-semibold text-gray-800 mb-6 text-center">
                    Регистрация
                </h1>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <Input
                        label="Имя"
                        type="text"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        required
                    />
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
                        togglePassword={true}
                        onChange={e => setPassword(e.target.value)}
                        required
                    />
                    <Input
                        label="Повторите пароль"
                        type="password"
                        value={passwordConfirm}
                        togglePassword={true}
                        onChange={e => setPasswordConfirm(e.target.value)}
                        required
                    />
                    <Button type="submit" className="w-full" disabled={loading}>
                        {loading ? <Spinner size="8" color="white"/> : 'Зарегистрироваться'}
                    </Button>
                </form>
                <div className="flex items-center justify-center mt-6 text-center text-sm text-gray-600">
                    Уже есть аккаунт?{' '}
                    <Button type="button" variant="link" onClick={() => router.push(routes.LOGIN)}>
                        Войти
                    </Button>
                </div>
            </motion.div>
        </div>
    );
}
