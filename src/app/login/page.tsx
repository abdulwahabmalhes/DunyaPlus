"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Lock, User, Mail, ArrowLeft, Loader2, CheckCircle2 } from "lucide-react";

export default function LoginPage() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const result = await signIn("credentials", {
                username,
                password,
                redirect: false,
            });

            if (result?.error) {
                setError("اسم المستخدم أو كلمة المرور غير صحيحة");
                setLoading(false);
            } else {
                // Success! Redirect to home
                router.push("/");
                router.refresh();
            }
        } catch (err) {
            setError("حدث خطأ. يرجى المحاولة مرة أخرى");
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 relative overflow-hidden">
            {/* Background Decorations */}
            <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
            <div className="absolute bottom-[-10%] left-[-10%] w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />

            <div className="w-full max-w-md relative z-10">
                <div className="text-center mb-8">
                    <div className="flex justify-center mb-6">
                        <img
                            src="/assets/brand/icon.png"
                            alt="Logo"
                            className="w-24 h-24 object-contain animate-in zoom-in duration-500"
                        />
                    </div>
                    <h1 className="text-4xl font-black mb-2 tracking-tight">مرحباً بك مجدداً 👋</h1>
                    <p className="text-muted-foreground">أدخل إلى لوحة قيادة حياتك</p>
                </div>

                <div className="bg-card border border-border rounded-2xl p-8 shadow-2xl">
                    <form onSubmit={handleLogin} className="space-y-6">

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-muted-foreground">اسم المستخدم</label>
                            <div className="relative">
                                <input
                                    type="text"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    className="w-full bg-secondary/50 border border-border rounded-xl px-4 py-3 pl-10 focus:outline-none focus:ring-2 focus:ring-primary text-right"
                                    placeholder="أدخل اسم المستخدم"
                                    required
                                />
                                <User className="absolute left-3 top-3.5 text-muted-foreground w-5 h-5" />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-muted-foreground">كلمة المرور</label>
                            <div className="relative">
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••"
                                    className="w-full bg-secondary border border-border rounded-xl px-4 py-3 pl-10 focus:ring-2 focus:ring-primary focus:outline-none transition-all"
                                    required
                                />
                                <Lock className="absolute left-3 top-3.5 text-muted-foreground w-5 h-5" />
                            </div>
                            {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold py-3.5 rounded-xl transition-all active:scale-[0.98] flex items-center justify-center gap-2"
                        >
                            {loading ? <Loader2 className="animate-spin" /> : "تسجيل الدخول"}
                        </button>
                    </form>

                    <div className="mt-6 pt-6 border-t border-border/50 text-center">
                        <p className="text-sm text-muted-foreground mb-3">ليس لديك حساب؟</p>
                        <Link href="/register" className="text-primary font-bold hover:underline">
                            إنشاء حساب جديد
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
