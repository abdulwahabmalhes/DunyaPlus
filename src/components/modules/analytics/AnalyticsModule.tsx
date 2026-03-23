"use client";

import { useAnalytics } from "@/hooks/useAnalytics";
import { useState, useEffect } from "react";
import { format, subDays, eachDayOfInterval, startOfYear, endOfYear } from "date-fns";
import { Activity, TrendingUp, Smile, Brain, Zap, Calendar as CalendarIcon, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export default function AnalyticsModule() {
    const today = new Date();
    const { data, loading } = useAnalytics();

    // Default states
    const activityMap = data?.activityMap || {};
    const insights = data?.insights || [];
    const averageMood = data?.averageMood || "0";

    // Create Map object for easier lookup
    // Key needs to be YYYY-MM-DD
    const activityMapObj = new Map(Object.entries(activityMap));

    // Select a random insight or show a default one
    const activeInsight = insights.length > 0
        ? insights[Math.floor(Math.random() * insights.length)]
        : "ابدأ يومك بذكر الله وخطط لمهامك، فالإنجاز يبدأ بنية صادقة.";

    // Calculate Productivity Score (Last 7 Days)
    const productivityScore = (() => {
        let total = 0;
        for (let i = 0; i < 7; i++) {
            const d = subDays(today, i).toISOString().split('T')[0];
            total += activityMapObj.get(d) || 0;
        }
        return Math.min(Math.round((total / 7) * 10), 100); // Normalize to 0-100 roughly
    })();

    // Generate Year Heatmap Data
    const yearStart = startOfYear(today);
    const yearEnd = endOfYear(today);
    const daysInYear = eachDayOfInterval({ start: yearStart, end: yearEnd });

    const [mounted, setMounted] = useState(false);
    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) return null;

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-24 gap-4">
                <Loader2 className="animate-spin text-primary" size={40} />
                <p className="text-muted-foreground">جاري تحليل بيانات حياتك...</p>
            </div>
        );
    }

    return (
        <div className="space-y-8 max-w-6xl mx-auto" dir="rtl">
            {/* Header */}
            <div className="border-b border-border pb-6">
                <h1 className="text-3xl md:text-4xl font-black tracking-tight flex items-center gap-3">
                    <Activity className="text-primary" size={40} />
                    تحليلات الحياة
                </h1>
                <p className="text-muted-foreground text-lg">
                    حلقة التغذية الراجعة لوجودك (مزامنة سحابية ☁️).
                </p>
            </div>

            {/* Top Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-card border border-border rounded-xl p-6 relative overflow-hidden group">
                    <div className="relative z-10">
                        <div className="flex justify-between items-start mb-2">
                            <h3 className="font-bold text-muted-foreground uppercase tracking-wider text-xs">نقاط الإنتاجية</h3>
                            <Zap className="text-amber-500" size={20} />
                        </div>
                        <div className="text-4xl font-black">{productivityScore}</div>
                        <p className="text-xs text-muted-foreground mt-1">متوسط آخر 7 أيام</p>
                    </div>
                    <div className="absolute right-0 bottom-0 opacity-10 transform translate-x-1/4 translate-y-1/4">
                        <Zap size={120} />
                    </div>
                </div>

                <div className="bg-card border border-border rounded-xl p-6">
                    <div className="flex justify-between items-start mb-2">
                        <h3 className="font-bold text-muted-foreground uppercase tracking-wider text-xs">مؤشر الرفاهية</h3>
                        <Smile className="text-green-500" size={20} />
                    </div>
                    <div className="text-4xl font-black">{averageMood}<span className="text-lg text-muted-foreground font-medium">/5</span></div>
                    <p className="text-xs text-muted-foreground mt-1">بناءً على السجلات اليومية</p>
                </div>

                <div className="bg-card border border-border rounded-xl p-6">
                    <div className="flex justify-between items-start mb-2">
                        <h3 className="font-bold text-muted-foreground uppercase tracking-wider text-xs">تفريغ العقل</h3>
                        <Brain className="text-purple-500" size={20} />
                    </div>
                    <div className="text-4xl font-black">
                        {activityMapObj.get(format(today, 'yyyy-MM-dd')) || 0}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">نقاط النشاط اليوم</p>
                </div>
            </div>

            {/* Activity Heatmap */}
            <div className="bg-card border border-border rounded-xl p-6">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="font-bold text-xl flex items-center gap-2">
                        <CalendarIcon className="text-primary" size={20} />
                        الاستمرارية السنوية
                    </h3>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>أقل</span>
                        <div className="flex gap-1">
                            <div className="w-3 h-3 rounded-sm bg-secondary" />
                            <div className="w-3 h-3 rounded-sm bg-primary/30" />
                            <div className="w-3 h-3 rounded-sm bg-primary/60" />
                            <div className="w-3 h-3 rounded-sm bg-primary" />
                        </div>
                        <span>أكثر</span>
                    </div>
                </div>

                <div className="flex flex-wrap gap-1">
                    {daysInYear.map(day => {
                        const dateStr = format(day, 'yyyy-MM-dd');
                        const score = activityMapObj.get(dateStr) || 0;

                        // Determine color based on activity score
                        let bgClass = "bg-secondary";
                        if (score > 0) bgClass = "bg-primary/20";
                        if (score > 5) bgClass = "bg-primary/40";
                        if (score > 10) bgClass = "bg-primary/60";
                        if (score > 15) bgClass = "bg-primary";

                        return (
                            <div
                                key={dateStr}
                                className={cn("w-3 h-3 rounded-sm transition-colors hover:ring-1 ring-offset-1 ring-foreground/20", bgClass)}
                                title={`${format(day, 'MMM d')}: ${score} نقطة`}
                            />
                        );
                    })}
                </div>
            </div>

            {/* AI Suggestions (Dynamic) */}
            <div className="bg-gradient-to-r from-blue-900/20 to-purple-900/20 border border-border rounded-xl p-6 md:p-8 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-purple-500 opacity-50" />
                <h3 className="font-bold text-xl mb-3 flex items-center gap-2">
                    <Brain className="text-blue-500 animate-pulse" /> رؤى النظام الذكية
                </h3>
                <p className="text-lg font-medium leading-relaxed font-arabic">
                    "{activeInsight}"
                </p>
            </div>
        </div>
    );
}
