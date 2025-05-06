import { usePathname } from 'next/navigation';

export function useRouteVisibility(visibleOn: string | string[]) {
    const pathname = usePathname();

    const routes = Array.isArray(visibleOn) ? visibleOn : [visibleOn];

    const isVisible = routes.some((route) => pathname.startsWith(route));

    return isVisible;
}
