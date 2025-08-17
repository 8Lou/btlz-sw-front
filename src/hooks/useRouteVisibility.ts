import { usePathname } from 'next/navigation';

export function useRouteVisibility(visibleOn: string | string[]) {
    const pathname = usePathname();

    const routes = Array.isArray(visibleOn) ? visibleOn : [visibleOn];

    const isVisible = pathname ? routes.some((route) => pathname.startsWith(route)) : false;

    return isVisible;
}
