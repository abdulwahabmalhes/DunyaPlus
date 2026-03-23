"use client";

import React, { createContext, useContext, ReactNode } from "react";
import { useSession, signOut as nextAuthSignOut, signIn } from "next-auth/react";

interface AuthContextType {
    isAuthenticated: boolean;
    user: {
        id: string;
        username: string;
        name: string;
        email?: string;
    } | null;
    login: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
    logout: () => void;
    updateCredentials: (username: string, password?: string) => Promise<{ success: boolean; error?: string }>;
    isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const { data: session, status, update } = useSession();
    const isLoading = status === "loading";
    const isAuthenticated = !!session?.user;

    const login = async (username: string, password: string) => {
        const result = await signIn("credentials", {
            username,
            password,
            redirect: false,
        });

        if (result?.error) {
            return { success: false, error: "فشل تسجيل الدخول. تأكد من البيانات" };
        }
        return { success: true };
    };

    const logout = async () => {
        await nextAuthSignOut({ callbackUrl: "/login" });
    };

    const updateCredentials = async (username: string, password?: string) => {
        try {
            const res = await fetch('/api/user/update', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password }),
            });
            const data = await res.json();
            if (res.ok) {
                // Update the session data if needed
                await update({
                    ...session,
                    user: {
                        ...session?.user,
                        username: username
                    }
                });
                return { success: true };
            }
            return { success: false, error: data.error };
        } catch (err) {
            return { success: false, error: "حدث خطأ أثناء التحديث" };
        }
    };

    const user = session?.user
        ? {
            id: (session.user as any).id || "",
            username: (session.user as any).username || "",
            name: session.user.name || "",
            email: session.user.email || undefined,
        }
        : null;

    return (
        <AuthContext.Provider
            value={{
                isAuthenticated,
                user,
                login,
                logout,
                updateCredentials,
                isLoading,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}
