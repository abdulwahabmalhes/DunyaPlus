"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Lock, User, Loader2, ArrowRight } from "lucide-react";

export default function LoginScreen() {
    const { login } = useAuth();
    const [password, setPassword] = useState("");
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [isRegistering, setIsRegistering] = useState(false);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            if (isRegistering) {
                if (!username || !password || !email) {
                    setError("الرجاء ملء جميع الحقول (اسم المستخدم، البريد، كلمة المرور)");
                    setLoading(false);
                    return;
                }

                const res = await fetch("/api/auth/register", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ username, password, email }),
                });

                const data = await res.json();

                if (!res.ok) {
                    throw new Error(data.error || "فشل إنشاء الحساب");
                }

                // After registration, auto-login
                const loginResult = await login(username, password);
                if (!loginResult.success) {
                    throw new Error(loginResult.error);
                }
            } else {
                const loginResult = await login(username, password);
                if (!loginResult.success) {
                    setError(loginResult.error || "كلمة المرور غير صحيحة");
                    setLoading(false);
                }
            }
        } catch (err: any) {
            setError(err.message);
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 bg-background flex flex-col items-center justify-center p-4 overflow-hidden" dir="rtl">
            {/* Background Decorations */}
            <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-[-10%] left-[-10%] w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="w-full max-w-md relative z-10 animate-in fade-in zoom-in duration-500">
                <div className="text-center mb-8">
                    <div className="w-24 h-24 mx-auto mb-4 relative animate-bounce-slow">
                        <img
                            src="/assets/brand/logo.png"
                            alt="Logo"
                            className="w-full h-full object-contain filter drop-shadow-[0_0_15px_rgba(45,190,158,0.5)]"
                        />
                    </div>
                    <h1 className="text-4xl font-black mb-2 tracking-tight">
                        {isRegistering ? "انضم للنخبة 🚀" : "مرحباً بك مجدداً 👋"}
                    </h1>
                    <p className="text-muted-foreground">
                        {isRegistering ? "ابدأ رحلة التحول الجذري" : "أدخل إلى لوحة قيادة حياتك"}
                    </p>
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
                                    placeholder={isRegistering ? "اختر اسم القائد" : "اسم القائد"}
                                    className="w-full bg-secondary/50 border border-border rounded-xl px-4 py-3 pl-10 focus:outline-none focus:ring-2 focus:ring-primary transition-all text-right"
                                />
                                <User className="absolute left-3 top-3.5 text-muted-foreground w-5 h-5" />
                            </div>
                        </div>

                        {isRegistering && (
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-muted-foreground">البريد الإلكتروني</label>
                                <div className="relative">
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="example@dunya.com"
                                        className="w-full bg-secondary/50 border border-border rounded-xl px-4 py-3 pl-10 focus:outline-none focus:ring-2 focus:ring-primary transition-all text-right"
                                    />
                                    <Lock className="absolute left-3 top-3.5 text-muted-foreground w-5 h-5" />
                                </div>
                            </div>
                        )}

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-muted-foreground">
                                {isRegistering ? "كلمة المرور الجديدة" : "كلمة المرور"}
                            </label>
                            <div className="relative">
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••"
                                    className="w-full bg-secondary border border-border rounded-xl px-4 py-3 pl-10 focus:ring-2 focus:ring-primary focus:outline-none transition-all text-right"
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
                            {loading ? <Loader2 className="animate-spin" /> : (
                                <>
                                    <span>{isRegistering ? "إنشاء حساب" : "تسجيل الدخول"}</span>
                                    {!loading && <ArrowRight size={18} />}
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-6 pt-6 border-t border-border/50 text-center">
                        <p className="text-sm text-muted-foreground mb-3">
                            {isRegistering ? "لديك حساب بالفعل؟" : "ليس لديك حساب؟"}
                        </p>
                        <button
                            onClick={() => {
                                setIsRegistering(!isRegistering);
                                setError("");
                                setUsername("");
                                setPassword("");
                                setEmail("");
                            }}
                            className="text-primary font-bold hover:underline"
                        >
                            {isRegistering ? "تسجيل الدخول" : "إنشاء حساب جديد"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
