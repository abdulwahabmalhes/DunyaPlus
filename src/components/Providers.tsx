"use client";

import React from "react";
import { SessionProvider } from "next-auth/react";

import { AuthProvider, useAuth } from "@/context/AuthContext";
import { SettingsProvider } from "@/context/SettingsContext";

import { GlobalDialogProvider } from "@/components/ui/GlobalDialog";
import { SplashScreen } from "@/components/ui/SplashScreen";

import { usePathname, useRouter } from "next/navigation";

function AuthWrapper({ children }: { children: React.ReactNode }) {
    const { isAuthenticated, isLoading } = useAuth();
    const pathname = usePathname();
    const router = useRouter();

    // Request notification permission when authenticated
    React.useEffect(() => {
        if (isAuthenticated) {
            import('@/lib/notifications').then(({ NotificationService }) => {
                NotificationService.requestPermission();
            });
        }
    }, [isAuthenticated]);

    // Route Protection Logic
    React.useEffect(() => {
        if (!isLoading && !isAuthenticated) {
            if (pathname !== '/login' && pathname !== '/register') {
                router.push('/login');
            }
        }
    }, [isLoading, isAuthenticated, pathname, router]);

    if (isLoading) {
        return <SplashScreen />;
    }

    // If not authenticated, only allow auth pages
    if (!isAuthenticated) {
        if (pathname === '/login' || pathname === '/register') {
            return <>{children}</>;
        }
        return null; // Redirecting...
    }

    return <>{children}</>;
}

import { ThemeProvider } from "next-themes";
import { ToastProvider } from "@/components/ui/Toast";
import { OnboardingWizard } from "@/components/ui/OnboardingWizard";

export function Providers({ children }: { children: React.ReactNode }) {
    return (
        <SessionProvider>
            <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
                <AuthProvider>
                    <GlobalDialogProvider>
                        <ToastProvider>
                            <SettingsProvider>
                                <AuthWrapper>
                                    <OnboardingWizard />
                                    {children}
                                </AuthWrapper>
                            </SettingsProvider>
                        </ToastProvider>
                    </GlobalDialogProvider>
                </AuthProvider>
            </ThemeProvider>
        </SessionProvider>
    );
}

