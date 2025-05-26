'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

interface AuthContextType {
    isAuth: boolean;
    isLoading: boolean;
    login: (token: string) => void;
    logout: () => void;
    user: {
        name: string;
        email: string;
    } | null;
}

const AuthContext = createContext<AuthContextType>({
    isAuth: false,
    isLoading: true,
    login: () => {},
    logout: () => {},
    user: null,
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [isAuth, setIsAuth] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [user, setUser] = useState<{ name: string; email: string; } | null>(null);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            setIsAuth(true);
            // TODO: Fetch user data from API
            setUser({
                name: 'Иван Смирнов',
                email: 'example@email.com'
            });
        }
        setIsLoading(false);
    }, []);

    const login = (token: string) => {
        localStorage.setItem('token', token);
        setIsAuth(true);
        // TODO: Fetch user data from API
        setUser({
            name: 'Иван Смирнов',
            email: 'example@email.com'
        });
    };

    const logout = () => {
        localStorage.removeItem('token');
        setIsAuth(false);
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ isAuth, isLoading, login, logout, user }}>
            {children}
        </AuthContext.Provider>
    );
};
