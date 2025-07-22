import type {Metadata} from "next";
import {Geist, Geist_Mono} from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import {ToastProvider} from "@/hooks/ToastContext";
import {AuthProvider} from "@/contexts/AuthContext";
import {WorkspaceProvider} from "@/contexts/WorkspaceContext";

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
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
    return (
        <html lang="en" suppressHydrationWarning={true}>
        <head>
            <meta name="robots" content="noindex, nofollow"/>
            <title>10X</title>
        </head>
        <body
            className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        >
        <AuthProvider>
            <ToastProvider>
                <Header/>
                    <WorkspaceProvider>
                        {children}
                    </WorkspaceProvider>
                <Footer/>
            </ToastProvider>
        </AuthProvider>
        </body>
        </html>
    );
}
