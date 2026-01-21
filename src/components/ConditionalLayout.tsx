'use client';
import React, { ReactNode, useState, useRef, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import Header from './Header/Header';
import Sidebar from './Sidebar';
import EducationModal from '@/components/Education/EducationModal';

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

function ConditionalLayoutContent({
  children,
  showHeader = true,
  showSidebar = true,
}: ConditionalLayoutProps) {
  const pathname = usePathname();
  const shouldHideHeader = authRoutes.some((route) => pathname?.startsWith(route));
  const finalShowHeader = showHeader && !shouldHideHeader;
  const finalShowSidebar = showSidebar && !shouldHideHeader;
  
  const [isHeaderVisible, setIsHeaderVisible] = useState(true);
  const [lastScrollTop, setLastScrollTop] = useState(0);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = (e: Event) => {
      const target = e.target as HTMLDivElement;
      const currentScrollTop = target.scrollTop;
      
      if (currentScrollTop > lastScrollTop && currentScrollTop > 70) {
        setIsHeaderVisible(false);
      } else if (currentScrollTop < lastScrollTop) {
        setIsHeaderVisible(true);
      }
      
      setLastScrollTop(currentScrollTop);
    };

    const container = scrollContainerRef.current;
    if (container) {
      container.addEventListener('scroll', handleScroll);
      return () => container.removeEventListener('scroll', handleScroll);
    }
  }, [lastScrollTop]);

  return (
    <div className="flex min-h-screen">
      {finalShowSidebar && <Sidebar />}
      <motion.div
        ref={scrollContainerRef}
        className="relative flex-1 min-w-0 overflow-auto h-screen"
        transition={{
          duration: 0.3,
          ease: 'easeInOut',
        }}
      >
        <EducationModal />
        {finalShowHeader && (
          <div 
            className="absolute z-70 top-0 right-0 transition-transform duration-300"
            style={{ transform: isHeaderVisible ? 'translateY(0)' : 'translateY(-100%)' }}
          >
            <Header />
          </div>
        )}
        {children}
      </motion.div>
    </div>
  );
}

export default function ConditionalLayout(props: ConditionalLayoutProps) {
  return <ConditionalLayoutContent {...props} />;
}
