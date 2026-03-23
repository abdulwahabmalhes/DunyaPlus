"use client";

import { useState, useEffect } from "react";
import { useRamadan, useSettings } from "@/hooks";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, BookOpen, Heart, Moon, Star, Trophy, Clock, Calendar, RefreshCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { RamadanSetup } from "./RamadanSetup";
import { DailyReligiousTasks } from "../religious/DailyReligiousTasks";
import { addDays, startOfDay } from "date-fns";

export function RamadanDashboard() {
    const { stats, dailyLogs, loading: ramadanLoading, getRamadanDay } = useRamadan();
    const { settings, loading: settingsLoading } = useSettings();
    const [currentTime, setCurrentTime] = useState(new Date());
    const [activeDay, setActiveDay] = useState<number | null>(null);

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    // Set initial active day once settings are loaded
    useEffect(() => {
        if (settings?.ramadanStartDate && activeDay === null) {
            setActiveDay(getRamadanDay(new Date(), settings.ramadanStartDate));
        }
    }, [settings, getRamadanDay, activeDay]);

    if (ramadanLoading || settingsLoading) {
        return <div className="animate-pulse h-64 bg-muted rounded-xl"></div>;
    }

    if (!settings?.ramadanStartDate) {
        return <RamadanSetup />;
    }

    const currentRamadanDay = getRamadanDay(currentTime, settings.ramadanStartDate);
    const displayDay = activeDay || currentRamadanDay;

    // Calculate date for the displayed day
    const startDate = new Date(settings.ramadanStartDate);
    const activeDate = addDays(startOfDay(startDate), displayDay - 1);
    const activeDateStr = format(activeDate, 'yyyy-MM-dd');

    // Find log for active day
    const activeLog = dailyLogs.find(l => l.ramadanDay === displayDay);

    // Determine phase
    let phase = "الرحمة";
    if (displayDay > 10) phase = "المغفرة";
    if (displayDay > 20) phase = "العتق من النار";

    const navigateDay = (direction: number) => {
        const nextDay = displayDay + direction;
        if (nextDay >= 1 && nextDay <= 30) {
            setActiveDay(nextDay);
        }
    };

    const cards = [
        {
            title: "نقاط اليوم",
            value: activeLog ? (
                (activeLog.taraweeh ? 10 : 0) +
                (activeLog.qiyam ? 15 : 0) +
                activeLog.quranPages +
                (activeLog.morningAzkar ? 5 : 0) +
                (activeLog.eveningAzkar ? 5 : 0) +
                (activeLog.preFtarDua ? 5 : 0) +
                Math.floor(activeLog.tasbihCount / 100)
            ) : 0,
            label: "نقطة",
            icon: Trophy,
            color: "text-yellow-500",
            bg: "bg-yellow-500/10"
        },
        {
            title: "قيام وتراويح",
            value: activeLog ? ((activeLog.taraweeh ? 8 : 0) + (activeLog.qiyam ? 8 : 0)) : 0, // Simplified for day view
            label: "ركعة",
            icon: Moon,
            color: "text-purple-500",
            bg: "bg-purple-500/10"
        },
        {
            title: "تلاوة القرآن",
            value: activeLog?.quranPages || 0,
            label: "صفحة",
            icon: BookOpen,
            color: "text-emerald-500",
            bg: "bg-emerald-500/10"
        },
        {
            title: "الصدقات",
            value: stats?.totalSadaqa || 0, // Keep total for sadaqa or filter if needed
            label: "AED",
            icon: Heart,
            color: "text-rose-500",
            bg: "bg-rose-500/10"
        }
    ];

    return (
        <div className="space-y-6">
            {/* Header / Hero */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-950 via-indigo-900 to-purple-900 text-white p-6 md:p-10 shadow-2xl">
                <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none rotate-12">
                    <Moon size={280} />
                </div>

                <div className="relative z-10 flex flex-col gap-6">
                    {/* Top Row: Time & Navigation */}
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-2">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-white/90 text-xs border border-white/10 backdrop-blur-md">
                                <Star size={12} className="fill-yellow-400 text-yellow-400" />
                                <span className="font-arabic font-bold">عشر {phase}</span>
                            </div>
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/20 text-white/80 text-xs border border-white/5 backdrop-blur-md">
                                <Clock size={12} />
                                <span className="font-mono">{format(currentTime, 'HH:mm:ss')}</span>
                            </div>
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/20 text-white/80 text-xs border border-white/5 backdrop-blur-md">
                                <Calendar size={12} />
                                <span className="font-arabic">{format(activeDate, 'EEEE, d MMMM', { locale: ar })}</span>
                            </div>
                        </div>

                        {/* Day Navigator */}
                        <div className="flex items-center bg-black/30 backdrop-blur-md rounded-xl p-1 border border-white/10">
                            <button
                                onClick={() => navigateDay(-1)}
                                className="p-2 hover:bg-white/10 rounded-lg transition-colors disabled:opacity-30"
                                disabled={displayDay <= 1}
                            >
                                <ChevronRight size={20} />
                            </button>
                            <div className="px-4 py-1 text-center min-w-[120px]">
                                <span className="text-xs text-white/60 block font-arabic leading-none mb-1">رمضان</span>
                                <span className="text-xl font-black font-arabic leading-none">{displayDay}</span>
                            </div>
                            <button
                                onClick={() => navigateDay(1)}
                                className="p-2 hover:bg-white/10 rounded-lg transition-colors disabled:opacity-30"
                                disabled={displayDay >= 30}
                            >
                                <ChevronLeft size={20} />
                            </button>
                            {displayDay !== currentRamadanDay && (
                                <button
                                    onClick={() => setActiveDay(currentRamadanDay)}
                                    className="ml-1 p-2 hover:bg-primary/50 bg-primary/20 rounded-lg transition-colors"
                                    title="العودة لليوم الحالي"
                                >
                                    <RefreshCcw size={16} />
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
                        <div className="flex-1 w-full">
                            <h2 className="text-4xl md:text-5xl font-black mb-3 font-arabic leading-tight">
                                {displayDay > 0 && displayDay <= 30
                                    ? `اليوم ${displayDay} من رمضان`
                                    : "رمضان كريم 🌙"}
                            </h2>
                            <p className="text-white/70 text-base md:text-lg max-w-xl font-arabic italic">
                                "من صام رمضان إيماناً واحتساباً غفر له ما تقدم من ذنبه"
                            </p>
                        </div>

                        <div className="flex flex-col items-center justify-center bg-white/10 backdrop-blur-xl rounded-3xl p-6 border border-white/10 min-w-[180px] shadow-inner">
                            <span className="text-xs font-arabic text-white/60 mb-1">المجموع الكلي</span>
                            <span className="text-4xl font-black text-yellow-400 drop-shadow-lg">{stats?.totalScore || 0}</span>
                            <div className="flex gap-1 mt-3">
                                {[1, 2, 3, 4, 5].map(i => (
                                    <Star key={i} size={14} className={cn(
                                        "transition-all duration-500",
                                        (stats?.totalScore || 0) > i * 100
                                            ? "text-yellow-400 fill-current scale-110"
                                            : "text-white/20"
                                    )} />
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        {cards.map((card, idx) => (
                            <motion.div
                                key={`${idx}-${displayDay}`}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="bg-card border border-border rounded-2xl p-4 flex flex-col items-center text-center hover:shadow-lg transition-all border-b-4"
                                style={{ borderBottomColor: card.color.replace('text-', '') }}
                            >
                                <div className={cn("p-3 rounded-2xl mb-3 shadow-sm", card.bg, card.color)}>
                                    <card.icon size={24} />
                                </div>
                                <div className="text-2xl font-black font-arabic mb-1">
                                    {card.value.toLocaleString()}
                                </div>
                                <div className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">
                                    {card.title}
                                </div>
                                <div className="text-[10px] text-primary font-medium mt-1">
                                    {card.label}
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="bg-card border border-border rounded-2xl p-6 h-full shadow-sm">
                        <DailyReligiousTasks targetDate={activeDateStr} />
                    </div>
                </div>
            </div>
        </div>
    );
}
