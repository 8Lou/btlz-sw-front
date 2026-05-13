'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { ApiError, getMe } from '@/api/api';
import { User } from '@/shared/types/types';
import { mergeUser } from '@/entities/user/model/mergeUser';
import { clearPersistedFilters } from '@/features/filter-controller';

interface AuthContextType {
  isAuth: boolean;
  isLoading: boolean;
  setLogin: (token: string, user: User) => void;
  setLogout: () => void;
  user: User | null;
  refreshUser: () => Promise<User | null>;
  updateUser: (patch: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType>({
  isAuth: false,
  isLoading: true,
  setLogin: () => {},
  setLogout: () => {},
  user: null,
  refreshUser: async () => null,
  updateUser: () => {},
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

      if (token) {
        setIsAuth(true);
      }

      if (savedUser) {
        try {
          const user = JSON.parse(savedUser);

          setUser(user);
        } catch (error) {
          console.error('Auth initialization error:', error);
          localStorage.removeItem('user');
          setUser(null);
        }
      }

      if (token) {
        try {
          const res = await getMe<unknown>();
          const nextUser =
            res && typeof res === 'object' && 'data' in res
              ? (res as { data: User }).data
              : (res as User);

          if (nextUser) {
            setUser((prev) => {
              const merged = mergeUser(prev, nextUser);

              localStorage.setItem('user', JSON.stringify(merged));

              return merged;
            });
            setIsAuth(true);
          }
        } catch (error) {
          if (error instanceof ApiError && error.statusCode === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            clearPersistedFilters();
            setIsAuth(false);
            setUser(null);
          } else {
            console.error('Refresh user error:', error);
          }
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
      clearPersistedFilters();
    }

    setIsAuth(false);
    setUser(null);
  };

  const updateUser = (patch: Partial<User>) => {
    setUser((prev) => {
      if (!prev) return prev;

      const nextUser = { ...prev, ...patch };

      localStorage.setItem('user', JSON.stringify(nextUser));

      return nextUser;
    });
  };

  const refreshUser = async (): Promise<User | null> => {
    if (typeof window === 'undefined') return null;

    const token = localStorage.getItem('token');

    if (!token) return null;

    try {
      const res = await getMe<unknown>();
      const nextUser =
        res && typeof res === 'object' && 'data' in res
          ? (res as { data: User }).data
          : (res as User);

      if (!nextUser) return null;

      let mergedResult: User = nextUser;

      setUser((prev) => {
        mergedResult = mergeUser(prev, nextUser);
        localStorage.setItem('user', JSON.stringify(mergedResult));

        return mergedResult;
      });
      setIsAuth(true);

      return mergedResult;
    } catch (error) {
      if (error instanceof ApiError && error.statusCode === 401) {
        setLogout();

        return null;
      }

      console.error('Refresh user error:', error);

      return null;
    }
  };

  return (
    <AuthContext.Provider
      value={{ isAuth, isLoading, setLogin, setLogout, user, refreshUser, updateUser }}
    >
      {children}
    </AuthContext.Provider>
  );
};
