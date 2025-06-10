'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import {User} from "@/types/auth";

interface AuthContextType {
    isAuth: boolean;
    isLoading: boolean;
    setLogin: (token: string, user: User) => void;
    setLogout: () => void;
    user: {
        name: string;
        email: string;
    } | null;
}

const AuthContext = createContext<AuthContextType>({
    isAuth: false,
    isLoading: true,
    setLogin: () => {},
    setLogout: () => {},
    user: null,
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [isAuth, setIsAuth] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [user, setUser] = useState<{ name: string; email: string; } | null>(null);

    useEffect(() => {
        const initializeAuth = async () => {
            const token = localStorage.getItem('token');
            const savedUser = localStorage.getItem('user');

            if (token && savedUser) {
                try {
                    const user = JSON.parse(savedUser);
                    setUser(user);
                    setIsAuth(true);
                } catch (error) {
                    console.error('Auth initialization error:', error);
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                    setIsAuth(false);
                    setUser(null);
                }
            } else {
                setIsAuth(false);
                setUser(null);
            }
            setIsLoading(false);
        };

        initializeAuth();
    }, []);

    const setLogin = (token: string, user: User) => {
        if (!token || !user) {
            console.error('Invalid login data');
            return;
        }
        try {
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));
            setIsAuth(true);
            setUser(user);
        } catch (error) {
            console.error('Error saving auth data:', error);
        }
    };

    const setLogout = () => {
        console.log('Logging out - Removing token and user data'); // Debug log
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setIsAuth(false);
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ isAuth, isLoading, setLogin, setLogout, user }}>
            {children}
        </AuthContext.Provider>
    );
};
