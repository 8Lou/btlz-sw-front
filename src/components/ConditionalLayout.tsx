'use client';

import React, { ReactNode, useState, useRef, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Header from './Header/Header';
import Sidebar from './Sidebar';
import EducationModal from '@/components/Education/EducationModal';
import { FeatureFlagLoader, PageGuard } from '@/features/feature-flags';

const authRoutes = [
  '/login',
  '/register',
  '/forgot-password',
  '/verify-email',
  '/confirm-email-change',
  '/welcome',
];

interface ConditionalLayoutProps {
  children: ReactNode;
  showHeader?: boolean;
  showSidebar?: boolean;
}

const ConditionalLayoutContent = ({
  children,
  showHeader = true,
  showSidebar = true,
}: ConditionalLayoutProps) => {
  const pathname = usePathname();
  const shouldHideHeader = authRoutes.some((route) => pathname?.startsWith(route));
  const finalShowHeader = showHeader && !shouldHideHeader;
  const finalShowSidebar = showSidebar && !shouldHideHeader;

  const [isHeaderVisible, setIsHeaderVisible] = useState(true);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const lastScrollTopRef = useRef(0);
  const rafIdRef = useRef<number | null>(null);
  const [headerHeight, setHeaderHeight] = useState(0);

  useEffect(() => {
    const container = scrollContainerRef.current;

    if (!container) return;

    const apply = () => {
      rafIdRef.current = null;
      const currentScrollTop = container.scrollTop;
      const last = lastScrollTopRef.current;

      if (currentScrollTop > last && currentScrollTop > 70) {
        setIsHeaderVisible((prev) => (prev ? false : prev));
      } else if (currentScrollTop < last) {
        setIsHeaderVisible((prev) => (prev ? prev : true));
      }

      lastScrollTopRef.current = currentScrollTop;
    };

    const handleScroll = () => {
      if (rafIdRef.current !== null) return;

      rafIdRef.current = window.requestAnimationFrame(apply);
    };

    container.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      container.removeEventListener('scroll', handleScroll);

      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!finalShowHeader) {
      setHeaderHeight(0);

      return;
    }

    const container = scrollContainerRef.current;

    if (!container) return;

    const headerEl = container.querySelector('[data-app-header]') as HTMLElement | null;

    if (!headerEl) return;

    const update = () => {
      setHeaderHeight(headerEl.getBoundingClientRect().height || 0);
    };

    update();

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;

    if (ro) ro.observe(headerEl);

    window.addEventListener('resize', update);

    return () => {
      window.removeEventListener('resize', update);
      ro?.disconnect();
    };
  }, [finalShowHeader]);

  return (
    <div className="flex min-h-screen">
      {finalShowSidebar && <Sidebar />}
      <div
        ref={scrollContainerRef}
        data-app-scroll-container
        className="relative flex-1 min-w-0 overflow-auto h-screen"
        style={
          {
            '--app-header-offset': `${finalShowHeader && isHeaderVisible ? headerHeight : 0}px`,
            '--app-header-height': `${headerHeight}px`,
          } as React.CSSProperties
        }
      >
        <FeatureFlagLoader />
        <EducationModal />
        {finalShowHeader && (
          <div
            className="absolute z-70 top-0 right-0 transition-transform duration-300"
            style={{ transform: isHeaderVisible ? 'translateY(0)' : 'translateY(-100%)' }}
          >
            <Header />
          </div>
        )}
        <PageGuard>{children}</PageGuard>
      </div>
    </div>
  );
};

export default function ConditionalLayout(props: ConditionalLayoutProps) {
  return <ConditionalLayoutContent {...props} />;
}
