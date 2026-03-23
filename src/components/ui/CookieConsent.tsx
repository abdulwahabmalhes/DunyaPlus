"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldCheck, X } from "lucide-react";

export function CookieConsent() {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const consent = typeof document !== 'undefined' &&
            document.cookie.split('; ').find(row => row.startsWith('cookie_consent='));
        if (!consent) {
            setIsVisible(true);
        }
    }, []);

    const handleAccept = () => {
        // Set cookie for 1 year
        const expires = new Date();
        expires.setFullYear(expires.getFullYear() + 1);
        document.cookie = `cookie_consent=true; path=/; expires=${expires.toUTCString()}; SameSite=Lax`;
        setIsVisible(false);
    };

    if (!isVisible) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ y: 100, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 100, opacity: 0 }}
                className="fixed bottom-6 left-6 right-6 md:left-auto md:right-8 md:max-w-md z-[110]"
            >
                <div className="bg-card border border-border shadow-2xl rounded-2xl p-6 relative overflow-hidden group">
                    {/* Decorative background flare */}
                    <div className="absolute -top-12 -right-12 w-24 h-24 bg-primary/10 rounded-full blur-2xl group-hover:bg-primary/20 transition-colors" />

                    <div className="flex items-start gap-4 relative z-10">
                        <div className="p-3 bg-primary/10 rounded-xl text-primary">
                            <ShieldCheck size={24} />
                        </div>
                        <div className="flex-1 space-y-2 text-right" dir="rtl">
                            <h3 className="font-bold text-lg">خصوصيتك تهمنا</h3>
                            <p className="text-sm text-muted-foreground leading-relaxed">
                                نستخدم الكوكيز لتحسين تجربتك وتخصيص المحتوى. بدخولك للبرنامج أنت توافق على سياسة الاستخدام.
                            </p>
                            <div className="flex gap-3 pt-2">
                                <button
                                    onClick={handleAccept}
                                    className="flex-1 bg-primary text-primary-foreground px-4 py-2 rounded-lg font-bold text-sm hover:scale-[1.02] active:scale-[0.98] transition-all"
                                >
                                    أوافق، دعنا نبدأ
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </motion.div>
        </AnimatePresence>
    );
}
