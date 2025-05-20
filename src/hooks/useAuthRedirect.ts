import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { routes } from '@/routes/routes';

export const useAuthRedirect = () => {
    const router = useRouter();
    const { isAuth, isLoading } = useAuth();

    useEffect(() => {
        if (!isLoading && !isAuth) {
            router.push(routes.LOGIN);
        }
    }, [isLoading, isAuth, router]);

    if (isLoading) {
        return {
            isAuth: false,
            isLoading: true
        };
    }

    return {
        isAuth,
        isLoading: false
    };
}; 