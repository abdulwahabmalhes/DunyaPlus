"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, X, Lightbulb, TrendingUp, Moon, DollarSign, Activity } from "lucide-react";
import { cn } from "@/lib/utils";
import { NotificationService } from "@/lib/notifications";

interface Reminder {
    id: string;
    text: string;
    icon: any;
    color: string;
}

export function SmartReminders() {
    const [activeReminder, setActiveReminder] = useState<Reminder | null>(null);

    useEffect(() => {
        const fetchContextualReminder = async () => {
            try {
                const res = await fetch('/api/dashboard/insights');
                if (!res.ok) return;
                const data = await res.json();

                const hour = new Date().getHours();
                let triggeredReminder: Reminder | null = null;

                // Priority 1: High Tasks left
                if (data.tasks.status === 'warning') {
                    triggeredReminder = {
                        id: "tasks",
                        text: "لديك مهام معلقة! أنجزها الآن لترفع مستواك قبل نهاية اليوم.",
                        icon: TrendingUp,
                        color: "text-purple-500 bg-purple-500/10"
                    };
                }
                // Priority 2: Low Prayer rate
                else if (data.religious.status === 'warning' || data.religious.status === 'neutral') {
                    triggeredReminder = {
                        id: "prayer",
                        text: "الالتزام الديني هو سر النجاح. لا تنسَ تسجيل صلواتك اليوم لتبقى في القمة.",
                        icon: Moon,
                        color: "text-indigo-500 bg-indigo-500/10"
                    };
                }
                // Priority 3: Finance Tip (Evening)
                else if (hour >= 18 && data.finance.status === 'warning') {
                    triggeredReminder = {
                        id: "finance",
                        text: "ميزانيتك تقترب من الخط الأحمر. حاول تقليل المصاريف غير الضرورية هذا المساء.",
                        icon: DollarSign,
                        color: "text-red-500 bg-red-500/10"
                    };
                }
                // Fallback: Motivational
                else {
                    triggeredReminder = {
                        id: "motivation",
                        text: "أنت تقوم بعمل رائع! استمر في الالتزام لتحصل على لقب 'المثابر' قريباً.",
                        icon: Activity,
                        color: "text-green-500 bg-green-500/10"
                    };
                }

                if (triggeredReminder) {
                    setActiveReminder(triggeredReminder);
                    // Trigger System Notification
                    NotificationService.show("Dunya+ | تنبيه ذكي", {
                        body: triggeredReminder.text,
                        tag: triggeredReminder.id,
                    });
                }
            } catch (error) {
                console.error("Reminder logic error:", error);
            }
        };

        const timer = setTimeout(fetchContextualReminder, 5000); // Check after 5s
        return () => clearTimeout(timer);
    }, []);

    if (!activeReminder) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="fixed bottom-6 right-6 z-50 max-w-sm w-full"
            >
                <div className="bg-card border border-border shadow-2xl rounded-2xl p-4 flex items-start gap-4 backdrop-blur-md">
                    <div className={cn("p-2 rounded-xl shrink-0", activeReminder.color)}>
                        <activeReminder.icon size={20} />
                    </div>

                    <div className="flex-1 space-y-1">
                        <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold text-primary uppercase tracking-widest font-arabic">تنبيه ذكي</span>
                            <button
                                onClick={() => setActiveReminder(null)}
                                className="text-muted-foreground hover:text-foreground transition-colors"
                            >
                                <X size={14} />
                            </button>
                        </div>
                        <p className="text-sm font-medium leading-snug font-arabic">
                            {activeReminder.text}
                        </p>
                    </div>

                    <div className="absolute -top-1 -left-1 w-3 h-3 bg-primary rounded-full animate-ping" />
                </div>
            </motion.div>
        </AnimatePresence>
    );
}
