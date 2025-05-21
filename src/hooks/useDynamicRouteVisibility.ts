import { usePathname } from 'next/navigation';

export const useDynamicRouteVisibility = (baseRoutes: string[]) => {
    const pathname = usePathname();
    
    return baseRoutes.some(route => pathname.startsWith(route));
}; 