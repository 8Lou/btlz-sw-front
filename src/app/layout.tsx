import type {Metadata} from "next";
import {Geist, Geist_Mono} from "next/font/google";
import {Inter} from "next/font/google";
import "./globals.css";
import {ToastProvider} from "@/hooks/ToastContext";
import {AuthProvider} from "@/contexts/AuthContext";
import {WorkspaceProvider} from "@/contexts/WorkspaceContext";
import ConditionalLayout from "@/components/ConditionalLayout";

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});

const inter = Inter({
    variable: "--font-inter",
    subsets: ["latin", "cyrillic"],
    display: "swap",
});

export const metadata: Metadata = {
    title: "10X",
    description: "10X - CRM система для маркетплейсов",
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
            <meta name="robots" content="noindex, nofollow"/>
            <title>10X</title>
        </head>
        <body
            className={`${geistSans.variable} ${geistMono.variable} ${inter.variable} antialiased`}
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
