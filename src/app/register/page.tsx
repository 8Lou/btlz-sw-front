'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {routes} from "@/routes/routes";
import Button from "@/shared/ui/button/Button";
import {register} from "@/api/api";
import {useToast} from "@/hooks/ToastContext";
import {ResponseMessage} from "@/shared/types/types";
import Spinner from "@/shared/ui/spinner/Spinner";
import Input from "@/shared/ui/input/Input";
import Link from "next/link";
import Logo10X from "../../../public/images/icons/Logo10X";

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

        if (password !== passwordConfirm) {
            showToast('Пароли не совпадают', 'warning');
            return;
        }
        
        setLoading(true);
        register<ResponseMessage>(email, name, password)
            .then((response) => {
                if (response.success) {
                    showToast(response.message, 'access');
                    router.push(routes.LOGIN);
                } else {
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
                    <h1 className="text-2xl font-semibold text-gray-800 mb-6 text-center">
                        Регистрация
                    </h1>
                    <form onSubmit={handleSubmit} className="mt-16 space-y-4">
                        <Input
                            placeholder="Ваше Имя"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                        <Input
                            placeholder="Ваш Email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                        <Input
                            placeholder="Придумайте пароль"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            togglePassword={true}
                            required
                        />
                        <Input
                            placeholder="Повторите пароль"
                            type="password"
                            value={passwordConfirm}
                            onChange={(e) => setPasswordConfirm(e.target.value)}
                            togglePassword={true}
                            required
                        />
                        <Button
                            type="submit"
                            className="mt-16 w-full"
                            disabled={loading || !name || !email || !password || !passwordConfirm}
                            size="lg"
                        >
                            {loading ? <Spinner size="8" color="white"/> : 'Зарегистрироваться'}
                        </Button>
                    </form>
                    <div className="mt-8 text-sm space-y-2 flex items-center gap-2 justify-center">
                        Уже были у нас?
                        <Link
                            href={routes.LOGIN}
                            className="text-[#762ADA] block"
                        >
                            Войдите
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
