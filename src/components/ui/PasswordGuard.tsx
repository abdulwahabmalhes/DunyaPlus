"use client";

import React, { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Lock, Unlock } from "lucide-react";

interface PasswordGuardProps {
    children: React.ReactNode;
    title?: string;
    description?: string;
}

export function PasswordGuard({
    children,
    title = "منطقة محمية",
    description = "يرجى إدخال كلمة السر للمتابعة"
}: PasswordGuardProps) {
    const { login, user } = useAuth();
    const [isUnlocked, setIsUnlocked] = useState(false);
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const handleUnlock = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user?.username) {
            setError("خطأ: لم يتم العثور على بيانات المستخدم");
            return;
        }

        setIsLoading(true);
        setError("");

        try {
            const result = await login(user.username, password);
            if (result.success) {
                setIsUnlocked(true);
            } else {
                setError("كلمة السر غير صحيحة");
                setPassword("");
            }
        } catch (err) {
            setError("حدث خطأ أثناء التحقق");
        } finally {
            setIsLoading(false);
        }
    };

    if (isUnlocked) {
        return <>{children}</>;
    }

    return (
        <div className="flex flex-col items-center justify-center min-h-[400px] p-6 text-center border-2 border-dashed border-muted rounded-xl bg-card">
            <div className="bg-primary/10 p-4 rounded-full mb-4">
                <Lock className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-xl font-bold mb-2">{title}</h3>
            <p className="text-muted-foreground mb-6 max-w-sm">
                {description}
            </p>

            <form onSubmit={handleUnlock} className="w-full max-w-xs space-y-4">
                <div className="relative">
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="أدخل كلمة السر..."
                        className="w-full px-4 py-2 rounded-lg border border-input bg-background focus:ring-2 focus:ring-primary focus:outline-none text-center"
                        autoFocus
                    />
                </div>
                {error && <p className="text-red-500 text-sm">{error}</p>}

                <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors font-medium disabled:opacity-50"
                >
                    {isLoading ? (
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                        <Unlock size={18} />
                    )}
                    {isLoading ? "جاري التحقق..." : "فتح القفل"}
                </button>
            </form>
        </div>
    );
}
