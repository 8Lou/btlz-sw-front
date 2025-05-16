'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import {routes} from "@/routes/routes";
import Input from "@/shared/ui/input/Input";

export default function RegistrationPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const router = useRouter();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // логика регистрации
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
                        onChange={e => setPassword(e.target.value)}
                        required
                    />
                    <button
                        type="submit"
                        className="w-full py-2 rounded-lg bg-blue-500 text-white hover:bg-blue-600 transition"
                    >
                        Зарегистрироваться
                    </button>
                </form>
                <p className="mt-6 text-center text-sm text-gray-600">
                    Уже есть аккаунт?{' '}
                    <button
                        type="button"
                        className="text-blue-500 hover:underline"
                        onClick={() => router.push(routes.LOGIN)}
                    >
                        Войти
                    </button>
                </p>
            </motion.div>
        </div>
    );
}
