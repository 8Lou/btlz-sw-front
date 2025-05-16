'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import {routes} from "@/routes/routes";
import Input from "@/shared/ui/input/Input";
import Button from "@/shared/ui/button/Button";

export default function ResetPasswordPage() {
    const [email, setEmail] = useState('');
    const router = useRouter();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // логика восстановления пароля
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
                    Восстановление пароля
                </h1>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <Input
                        label="Email"
                        type="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        required
                    />
                    <Button type="submit" className="w-full">
                        Отправить ссылку
                    </Button>
                </form>
                <p className="mt-6 text-center text-sm text-gray-600">
                    Вспомнили пароль?{' '}
                    <Button type="button" variant="link" onClick={() => router.push(routes.LOGIN)}>
                        Войти
                    </Button>
                </p>
            </motion.div>
        </div>
    );
}
