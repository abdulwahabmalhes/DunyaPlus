"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Shield, Lock, User, Loader2, Crown } from "lucide-react";

export default function AdminPage() {
    const router = useRouter();
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);
    const [loginLoading, setLoginLoading] = useState(false);
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    // Check if already authenticated
    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        try {
            const res = await fetch('/api/admin/auth');
            if (res.ok) {
                const data = await res.json();
                if (data.isAdmin) {
                    setIsAuthenticated(true);
                }
            }
        } catch {
            // Not authenticated
        } finally {
            setLoading(false);
        }
    };

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setLoginLoading(true);

        try {
            const res = await fetch('/api/admin/auth', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password }),
            });

            const data = await res.json();

            if (res.ok) {
                console.log('Login API success, redirecting to dashboard...');
                setIsAuthenticated(true);
                window.location.href = '/admin/dashboard';
            } else {
                console.log('Login API failed:', data.error);
                setError(data.error || 'فشل تسجيل الدخول');
            }
        } catch (err) {
            console.error('Login error:', err);
            setError('حدث خطأ');
        } finally {
            setLoginLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-primary"></div>
            </div>
        );
    }

    if (isAuthenticated) {
        router.push('/admin/dashboard');
        return null;
    }

    return (
        <div className="min-h-screen bg-background flex items-center justify-center p-4" dir="rtl">
            <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/5 to-primary/5"></div>

            <div className="w-full max-w-md relative z-10">
                <div className="text-center mb-8">
                    <div className="w-20 h-20 bg-yellow-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Crown className="w-10 h-10 text-yellow-500" />
                    </div>
                    <h1 className="text-3xl font-black mb-2">لوحة الإدارة</h1>
                    <p className="text-muted-foreground">دخول المشرفين فقط</p>
                </div>

                <div className="bg-card border border-border rounded-2xl p-8 shadow-2xl">
                    <form onSubmit={handleLogin} className="space-y-5">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-muted-foreground">
                                اسم المستخدم
                            </label>
                            <div className="relative">
                                <input
                                    type="text"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    className="w-full bg-secondary border border-border rounded-xl px-4 py-3 pl-12 focus:outline-none focus:ring-2 focus:ring-yellow-500 text-right"
                                    placeholder="اسم المشرف"
                                    required
                                />
                                <User className="absolute left-4 top-3.5 text-muted-foreground w-5 h-5" />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-muted-foreground">
                                كلمة السر
                            </label>
                            <div className="relative">
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full bg-secondary border border-border rounded-xl px-4 py-3 pl-12 focus:outline-none focus:ring-2 focus:ring-yellow-500 text-right"
                                    placeholder="••••••••"
                                    required
                                />
                                <Lock className="absolute left-4 top-3.5 text-muted-foreground w-5 h-5" />
                            </div>
                        </div>

                        {error && (
                            <div className="bg-red-500/10 border border-red-500/30 text-red-500 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
                                <Shield size={18} />
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loginLoading}
                            className="w-full bg-yellow-500 hover:bg-yellow-400 text-black font-bold py-3.5 rounded-xl transition-all active:scale-[0.98] flex items-center justify-center gap-2"
                        >
                            {loginLoading ? (
                                <Loader2 className="animate-spin" />
                            ) : (
                                <>
                                    <Shield size={20} />
                                    دخول لوحة الإدارة
                                </>
                            )}
                        </button>
                    </form>
                </div>

                <p className="text-center text-xs text-muted-foreground mt-6">
                    🔒 محمي - للمشرفين المعتمدين فقط
                </p>
            </div>
        </div>
    );
}
