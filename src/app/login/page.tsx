'use client';

import React, {useState} from 'react';
import {useRouter} from 'next/navigation';
import {motion} from 'framer-motion';
import {login} from "@/api/api";
import {useToast} from "@/hooks/ToastContext";
import {routes} from "@/routes/routes";
import {useAuth} from "@/contexts/AuthContext";
import Spinner from "@/shared/ui/spinner/Spinner";
import Input from "@/shared/ui/input/Input";
import Button from "@/shared/ui/button/Button";
import {LoginResponse} from "@/shared/types/types";
import Link from "next/link";

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [password, setPassword] = useState('');
    const router = useRouter();
    const {showToast} = useToast();
    const {setLogin} = useAuth();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true)
        login<LoginResponse>(email, password)
            .then((response) => {
                const token = response?.data?.access_token;

                if (!token) {
                    throw new Error('No token received');
                }
                
                showToast(response?.message, 'access');
                localStorage.setItem('token', token);

                setLogin(token, response?.data?.user);

                const workspaceId = String(response?.data?.user?.workspaceIds?.[0]);

                if (response?.data?.user?.hasCabinets) {
                    router.push(routes.SPACE_SETTINGS(workspaceId));
                } else {
                    router.push(routes.WELCOME);
                }
            })
            .catch((err) => {
                console.error('Login error:', err);
                showToast(`${err.message}`, 'error');
            })
            .finally(() => {
                setLoading(false);
            });
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
            <motion.div
                initial={{opacity: 0, scale: 0.95}}
                animate={{opacity: 1, scale: 1}}
                transition={{duration: 0.5, ease: 'easeOut'}}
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
                    <Button
                        type="submit"
                        className="w-full"
                        disabled={loading}
                        size="lg"
                    >
                        {loading ? <Spinner size="8" color="white"/> : 'Войти'}
                    </Button>
                </form>

                <div className="mt-5 text-center space-y-2">
                    <Link 
                        href={routes.REGISTER}
                        className="text-blue-500 hover:text-blue-600 text-sm block"
                    >
                        Создать аккаунт
                    </Link>
                    <Link 
                        href={routes.FORGOT_PASSWORD}
                        className="text-blue-500 hover:text-blue-600 text-sm block"
                    >
                        Забыли пароль?
                    </Link>
                </div>
            </motion.div>
        </div>
    );
}
