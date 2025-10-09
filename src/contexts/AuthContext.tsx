'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import {User} from "@/shared/types/types";

interface AuthContextType {
    isAuth: boolean;
    isLoading: boolean;
    setLogin: (token: string, user: User) => void;
    setLogout: () => void;
    user: User | null;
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
    const [user, setUser] = useState<User | null>(null);

    useEffect(() => {
        const initializeAuth = async () => {
            if (typeof window === 'undefined') {
                setIsLoading(false);
                return;
            }
            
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
            if (typeof window !== 'undefined') {
                localStorage.setItem('token', token);
                localStorage.setItem('user', JSON.stringify(user));
            }
            setIsAuth(true);
            setUser(user);
        } catch (error) {
            console.error('Error saving auth data:', error);
        }
    };

    const setLogout = () => {
        if (typeof window !== 'undefined') {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
        }
        setIsAuth(false);
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ isAuth, isLoading, setLogin, setLogout, user }}>
            {children}
        </AuthContext.Provider>
    );
};
