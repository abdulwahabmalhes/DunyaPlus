"use client";

import { useRamadan, RamadanGoal } from "@/hooks";
import { useState } from "react";
import { BookOpen, Check, ChevronRight, Plus, Target } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { Progress } from "@/components/ui/progress";

const KHATMA_PAGES = 604;
const GOAL_OPTIONS = [
    { label: "ختمة واحدة", value: 1, icon: "📖" },
    { label: "ختمتين", value: 2, icon: "📚" },
    { label: "3 ختمات", value: 3, icon: "🕌" },
    { label: "نصف ختمة", value: 0.5, icon: "🌗" },
];

export function QuranKhatmaTracker() {
    const { goals, addGoal, updateGoal, dailyLogs, updateDailyLog, getRamadanDay } = useRamadan();
    const [pagesInput, setPagesInput] = useState("");

    // Find existing Quran goal
    const quranGoal = goals.find(g => g.type === "quran");
    const currentDay = getRamadanDay(new Date());

    // Get today's logged pages
    const todayLog = dailyLogs.find(l => l.ramadanDay === currentDay);
    const todayPages = todayLog?.quranPages || 0;

    // Calculate progress
    const targetPages = quranGoal ? quranGoal.targetValue * KHATMA_PAGES : KHATMA_PAGES;
    const totalPagesRead = dailyLogs.reduce((sum, log) => sum + log.quranPages, 0);
    const progressPercent = Math.min(100, (totalPagesRead / targetPages) * 100);

    // Ideally user reads X pages per day
    const daysRemaining = 30 - currentDay + 1;
    const pagesLeft = Math.max(0, targetPages - totalPagesRead);
    const dailyTarget = daysRemaining > 0 ? Math.ceil(pagesLeft / daysRemaining) : 0;

    const handleSetGoal = async (val: number) => {
        if (quranGoal) {
            await updateGoal(quranGoal.id, { targetValue: val });
        } else {
            await addGoal({
                title: "ختمة القرآن الكريم",
                type: "quran",
                targetValue: val,
                unit: "khatma"
            });
        }
    };

    const handleAddPages = async () => {
        const pages = parseInt(pagesInput);
        if (!pages || isNaN(pages)) return;

        const dateStr = new Date().toISOString().split('T')[0];

        // Update daily log
        await updateDailyLog(currentDay, dateStr, {
            quranPages: todayPages + pages
        });

        setPagesInput("");
    };

    return (
        <div className="bg-card border border-border rounded-xl p-6">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="text-xl font-bold flex items-center gap-2">
                        <BookOpen className="text-emerald-500" />
                        تلاوة القرآن الكريم
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1">
                        الهدف: {quranGoal ? `${quranGoal.targetValue} ختمة` : "لم يحدد بعد"}
                        Wait, ({targetPages} صفحة)
                    </p>
                </div>
                <div className="text-right">
                    <div className="text-3xl font-black text-emerald-500">{totalPagesRead}</div>
                    <div className="text-xs text-muted-foreground">صفحة مقروءة</div>
                </div>
            </div>

            {/* Progress Bar */}
            <div className="mb-8">
                <div className="flex justify-between text-xs mb-2">
                    <span>التقدم العام</span>
                    <span>{Math.round(progressPercent)}%</span>
                </div>
                <Progress value={progressPercent} className="h-3" />
                <div className="mt-2 text-xs text-center text-muted-foreground flex justify-between">
                    <span>متبقي {pagesLeft} صفحة</span>
                    {dailyTarget > 0 && <span className="text-emerald-500 font-medium">مطلوب {dailyTarget} صفحة يومياً</span>}
                </div>
            </div>

            {/* Interaction Area */}
            <div className="grid md:grid-cols-2 gap-6">
                {/* 1. Daily Input */}
                <div className="bg-muted/30 rounded-lg p-4 border border-border/50">
                    <label className="text-sm font-medium mb-3 block">تسجيل التلاوة اليومية</label>
                    <div className="flex gap-2">
                        <input
                            type="number"
                            placeholder="كم صفحة قرأت؟"
                            value={pagesInput}
                            onChange={(e) => setPagesInput(e.target.value)}
                            className="flex-1 bg-background border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                        />
                        <button
                            onClick={handleAddPages}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-md font-medium text-sm transition-colors"
                        >
                            تثبيت
                        </button>
                    </div>
                    {todayPages > 0 && (
                        <div className="mt-3 text-sm text-emerald-600 flex items-center gap-2 bg-emerald-500/10 p-2 rounded-md">
                            <Check size={14} />
                            قرأت اليوم {todayPages} صفحة، أحسنت!
                        </div>
                    )}
                </div>

                {/* 2. Goal Setting */}
                <div>
                    <label className="text-sm font-medium mb-3 block">تعديل هدف الختمة</label>
                    <div className="grid grid-cols-2 gap-2">
                        {GOAL_OPTIONS.map((opt) => (
                            <button
                                key={opt.value}
                                onClick={() => handleSetGoal(opt.value)}
                                className={cn(
                                    "px-3 py-2 rounded-md border text-xs font-medium transition-all hover:bg-emerald-500/5 flex items-center gap-2 justify-center",
                                    quranGoal?.targetValue === opt.value
                                        ? "border-emerald-500 bg-emerald-500/10 text-emerald-600 ring-1 ring-emerald-500"
                                        : "border-border text-muted-foreground"
                                )}
                            >
                                <span>{opt.icon}</span>
                                {opt.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
