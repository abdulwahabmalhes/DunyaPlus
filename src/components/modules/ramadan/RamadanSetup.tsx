"use client";

import { useState } from "react";
import { useSettings } from "@/hooks";
import { subDays } from "date-fns";
import { Moon, Star, CheckCircle2, XCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export function RamadanSetup() {
    const { updateSettings } = useSettings();
    const [step, setStep] = useState(0); // 0: Enable Mode?, 1: Which Day?
    const [day, setDay] = useState("1");
    const [loading, setLoading] = useState(false);

    const handleEnableMode = async (enabled: boolean) => {
        if (!enabled) {
            setLoading(true);
            try {
                await updateSettings({
                    ramadanModeEnabled: false
                });
            } catch (error) {
                console.error("Failed to disable Ramadan mode:", error);
            } finally {
                setLoading(false);
            }
        } else {
            setStep(1);
        }
    };

    const handleSaveDay = async () => {
        setLoading(true);
        try {
            const today = new Date();
            const ramadanDayNum = parseInt(day);
            const startDate = subDays(today, ramadanDayNum - 1);

            await updateSettings({
                ramadanStartDate: startDate.toISOString(),
                ramadanModeEnabled: true
            });
        } catch (error) {
            console.error("Failed to save Ramadan setup:", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-[500px] flex items-center justify-center p-4">
            <AnimatePresence mode="wait">
                {step === 0 ? (
                    <motion.div
                        key="step0"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 1.05 }}
                        className="bg-card border border-border rounded-3xl p-8 max-w-md w-full text-center shadow-2xl relative overflow-hidden"
                    >
                        <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                            <Moon size={120} />
                        </div>

                        <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6 text-primary">
                            <Star size={40} className="fill-current" />
                        </div>

                        <h2 className="text-3xl font-black mb-4 font-arabic">تفعيل مود رمضان؟ 🌙</h2>
                        <p className="text-muted-foreground mb-8 font-arabic leading-relaxed text-lg">
                            يمكنك تفعيل هذا المود للحصول على لوحة تحكم مخصصة للعبادات والمهام الرمضانية، أو الاستمرار باللوحة العادية.
                        </p>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <button
                                onClick={() => handleEnableMode(true)}
                                disabled={loading}
                                className="flex items-center justify-center gap-2 px-6 py-4 bg-primary text-primary-foreground rounded-2xl font-bold font-arabic hover:opacity-90 transition-all shadow-lg active:scale-95 text-lg"
                            >
                                <CheckCircle2 size={20} />
                                نعم، فَعّل المود
                            </button>
                            <button
                                onClick={() => handleEnableMode(false)}
                                disabled={loading}
                                className="flex items-center justify-center gap-2 px-6 py-4 bg-muted text-muted-foreground rounded-2xl font-bold font-arabic hover:bg-muted/80 transition-all active:scale-95 text-lg"
                            >
                                <XCircle size={20} />
                                لا، شكراً
                            </button>
                        </div>
                    </motion.div>
                ) : (
                    <motion.div
                        key="step1"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="bg-card border border-border rounded-3xl p-8 max-w-md w-full text-center shadow-2xl"
                    >
                        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6 text-primary">
                            <Moon size={32} />
                        </div>

                        <h2 className="text-2xl font-black mb-2 font-arabic tracking-tight text-foreground">أي يوم نحن في رمضان؟</h2>
                        <p className="text-muted-foreground mb-8 font-arabic text-sm px-4">
                            سنقوم بضبط العداد والمهام بناءً على إجابتك ليظهر لك اليوم الصحيح.
                        </p>

                        <div className="space-y-6">
                            <div className="flex justify-center gap-3">
                                {[1, 2, 3, 4, 5, 10, 15, 20, 25, 30].map((val) => (
                                    <button
                                        key={val}
                                        type="button"
                                        onClick={() => setDay(val.toString())}
                                        className={`w-10 h-10 rounded-xl font-bold transition-all border-2 ${day === val.toString()
                                                ? "bg-primary border-primary text-primary-foreground scale-110 shadow-md"
                                                : "border-muted hover:border-primary/30"
                                            }`}
                                    >
                                        {val}
                                    </button>
                                ))}
                            </div>

                            <div className="flex flex-col gap-4">
                                <label className="text-right text-xs font-bold text-muted-foreground mr-1 uppercase tracking-widest">أو أدخل اليوم يدوياً</label>
                                <input
                                    type="number"
                                    min="1"
                                    max="30"
                                    value={day}
                                    onChange={(e) => setDay(e.target.value)}
                                    className="w-full h-14 bg-muted/50 border-2 border-muted rounded-2xl px-4 text-center text-2xl font-black focus:border-primary focus:ring-0 transition-all outline-none"
                                />

                                <div className="flex gap-2">
                                    <button
                                        onClick={() => setStep(0)}
                                        className="h-14 px-6 bg-muted text-muted-foreground rounded-2xl font-bold font-arabic hover:bg-muted/80 transition-all active:scale-95"
                                    >
                                        رجوع
                                    </button>
                                    <button
                                        onClick={handleSaveDay}
                                        disabled={loading || !day}
                                        className="flex-1 h-14 bg-primary text-primary-foreground rounded-2xl font-black font-arabic text-xl shadow-[0_4px_14px_0_rgba(var(--primary),0.39)] hover:opacity-90 transition-all active:scale-[0.98] disabled:opacity-50"
                                    >
                                        {loading ? "جاري الضبط..." : "بدء البرمجة"}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
