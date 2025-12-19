import type { Metadata } from 'next';
import { Inter, Roboto } from 'next/font/google';
import './globals.css';
import { ToastProvider } from '../contexts/ToastContext/ToastContext';
import { AuthProvider } from '@/contexts/AuthContext';
import { WorkspaceProvider } from '@/contexts/WorkspaceContext';
import ConditionalLayout from '@/components/ConditionalLayout';
import clsx from 'clsx';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin', 'cyrillic'],
  display: 'swap',
});

const roboto = Roboto({
  variable: '--font-roboto',
  subsets: ['latin', 'cyrillic'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: '10X',
  description: '10X - CRM система для маркетплейсов',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const showHeader = true;
  const showSidebar = true;
  return (
    <html lang="en" suppressHydrationWarning={true}>
      <head>
        <meta name="robots" content="noindex, nofollow" />
        <title>10X</title>
      </head>
      <body
        className={clsx(inter.variable, roboto.variable, 'antialiased')}
        suppressHydrationWarning={true}
      >
        <AuthProvider>
          <ToastProvider>
            <WorkspaceProvider>
              <ConditionalLayout showHeader={showHeader} showSidebar={showSidebar}>
                {children}
              </ConditionalLayout>
            </WorkspaceProvider>
          </ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
