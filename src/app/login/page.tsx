'use client';

import React, {useState} from 'react';
import {useRouter} from 'next/navigation';
import {login} from "@/api/api";
import {useToast} from "@/hooks/ToastContext";
import {routes} from "@/routes/routes";
import {useAuth} from "@/contexts/AuthContext";
import Spinner from "@/shared/ui/spinner/Spinner";
import Input from "@/shared/ui/input/Input";
import Button from "@/shared/ui/button/Button";
import {LoginResponse} from "@/shared/types/types";
import Link from "next/link";
import Logo10X from "../../../public/images/icons/Logo10X";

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

            <div className="w-1/2 flex items-center justify-center max-w-[350px] m-auto">
                <div className="w-full max-w-md">
                    <h1 className="text-2xl font-semibold text-gray-800 text-center">
                        Авторизация
                    </h1>
                    <form onSubmit={handleSubmit} className="mt-16 space-y-4">
                        <Input
                            placeholder="Email"
                            type="email"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            required
                        />
                        <div>
                            <Input
                                placeholder="Пароль"
                                type="password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                togglePassword={true}
                                required
                            />
                            <Link
                                href={routes.FORGOT_PASSWORD}
                                className="mt-1 text-[#762ADA] text-sm block text-right"
                            >
                                Забыли пароль?
                            </Link>
                        </div>
                        <Button
                            type="submit"
                            className="mt-16 w-full"
                            disabled={loading}
                            size="lg"
                        >
                            {loading ? <Spinner size="8" color="white"/> : 'Войти'}
                        </Button>
                        <div className="mt-8 text-sm space-y-2 flex items-center gap-2 justify-center">
                            Впервые тут?
                            <Link
                                href={routes.REGISTER}
                                className="text-[#762ADA] block"
                            >
                                Зарегистрируйтесь
                            </Link>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
