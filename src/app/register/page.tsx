"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Lock, User, Mail, ArrowRight, Loader2, ShieldCheck } from "lucide-react";

export default function RegisterPage() {
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const router = useRouter();

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const res = await fetch("/api/auth/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, email, password }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "فشل إنشاء الحساب");
            }

            setSuccess(true);
            
            // Automatic login after registration
            const loginResult = await signIn("credentials", {
                username,
                password,
                redirect: false,
            });

            if (loginResult?.error) {
                setError("تم إنشاء الحساب ولكن فشل تسجيل الدخول التلقائي");
                setLoading(false);
            } else {
                router.push("/");
                router.refresh();
            }
        } catch (err: any) {
            setError(err.message);
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 relative overflow-hidden" dir="rtl">
            {/* Background Decorations */}
            <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="w-full max-w-md relative z-10">
                <div className="text-center mb-8">
                    <div className="flex justify-center mb-6">
                        <img
                            src="/assets/brand/icon.png"
                            alt="Logo"
                            className="w-24 h-24 object-contain animate-pulse"
                        />
                    </div>
                    <h1 className="text-4xl font-black mb-2 tracking-tight">انضم للنخبة 🚀</h1>
                    <p className="text-muted-foreground">ابدأ رحلة التحول الجذري مع دُنيا بلس</p>
                </div>

                <div className="bg-card border border-border rounded-2xl p-8 shadow-2xl">
                    {success ? (
                        <div className="text-center py-8 animate-in zoom-in">
                            <ShieldCheck className="w-16 h-16 mx-auto text-primary mb-4" />
                            <h2 className="text-2xl font-bold mb-2">تم إنشاء الحساب بنجاح!</h2>
                            <p className="text-muted-foreground mb-6">جاري تحويلك إلى لوحة التحكم...</p>
                            <Loader2 className="w-8 h-8 mx-auto animate-spin text-primary" />
                        </div>
                    ) : (
                        <form onSubmit={handleRegister} className="space-y-5">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-muted-foreground">اسم المستخدم</label>
                                <div className="relative">
                                    <input
                                        type="text"
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                        className="w-full bg-secondary/50 border border-border rounded-xl px-4 py-3 pl-10 focus:outline-none focus:ring-2 focus:ring-primary transition-all text-right"
                                        placeholder="اختر اسم القائد"
                                        required
                                    />
                                    <User className="absolute left-3 top-3.5 text-muted-foreground w-5 h-5" />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-muted-foreground">البريد الإلكتروني</label>
                                <div className="relative">
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full bg-secondary/50 border border-border rounded-xl px-4 py-3 pl-10 focus:outline-none focus:ring-2 focus:ring-primary transition-all text-right"
                                        placeholder="example@dunya.com"
                                        required
                                    />
                                    <Mail className="absolute left-3 top-3.5 text-muted-foreground w-5 h-5" />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-muted-foreground">كلمة المرور</label>
                                <div className="relative">
                                    <input
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="••••••••"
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
                                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold py-3.5 rounded-xl transition-all active:scale-[0.98] flex items-center justify-center gap-2 mt-4"
                            >
                                {loading ? <Loader2 className="animate-spin" /> : (
                                    <>
                                        <span>إنشاء حساب جديد</span>
                                        <ArrowRight size={20} />
                                    </>
                                )}
                            </button>
                        </form>
                    )}

                    {!success && (
                        <div className="mt-6 pt-6 border-t border-border/50 text-center">
                            <p className="text-sm text-muted-foreground mb-3">لديك حساب بالفعل؟</p>
                            <Link href="/login" className="text-primary font-bold hover:underline">
                                تسجيل الدخول
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
