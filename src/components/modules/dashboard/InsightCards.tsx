"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
    DollarSign,
    Moon,
    Activity,
    Clock,
    TrendingUp,
    TrendingDown,
    Loader2
} from "lucide-react";
import { cn } from "@/lib/utils";

interface InsightCardProps {
    title: string;
    value: string;
    subtitle: string;
    icon: any;
    color: string;
    trend?: { value: string; isPositive: boolean };
    status: 'good' | 'neutral' | 'warning';
}

function InsightCard({ title, value, subtitle, icon: Icon, color, trend, status }: InsightCardProps) {
    const statusColors = {
        good: "border-green-500/30 bg-green-500/5",
        neutral: "border-blue-500/30 bg-blue-500/5",
        warning: "border-red-500/30 bg-red-500/5"
    };

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className={cn(
                "relative group overflow-hidden rounded-3xl border p-5 transition-all hover:shadow-xl",
                statusColors[status]
            )}
        >
            <div className="relative z-10 flex flex-col h-full justify-between gap-4">
                <div className="flex items-start justify-between">
                    <div className={cn("p-3 rounded-2xl bg-gradient-to-br shadow-lg", color)}>
                        <Icon size={20} className="text-white" />
                    </div>
                    {trend && (
                        <div className={cn(
                            "flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full",
                            trend.isPositive ? "text-green-600 bg-green-500/20" : "text-red-600 bg-red-500/20"
                        )}>
                            {trend.isPositive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                            {trend.value}
                        </div>
                    )}
                </div>

                <div>
                    <h3 className="text-sm font-bold text-muted-foreground mb-1 font-arabic">{title}</h3>
                    <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-black tracking-tight">{value}</span>
                    </div>
                    <p className="text-[10px] text-muted-foreground font-medium mt-1 font-arabic">{subtitle}</p>
                </div>
            </div>

            {/* Decoration */}
            <div className={cn(
                "absolute -right-4 -bottom-4 w-24 h-24 rounded-full blur-3xl opacity-20 transition-all group-hover:opacity-40",
                color
            )} />
        </motion.div>
    );
}

export function InsightCards() {
    const [insights, setInsights] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchInsights = async () => {
            try {
                const res = await fetch('/api/dashboard/insights');
                if (res.ok) {
                    const data = await res.json();
                    const mappedInsights = [
                        {
                            title: "الحالة المالية",
                            value: data.finance.value,
                            subtitle: "صافي المدخرات (هذا الشهر)",
                            icon: DollarSign,
                            color: "from-green-500 to-emerald-500",
                            trend: data.finance.trend,
                            status: data.finance.status
                        },
                        {
                            title: "الالتزام الديني",
                            value: data.religious.value,
                            subtitle: "معدل الالتزام (آخر 7 أيام)",
                            icon: Moon,
                            color: "from-blue-500 to-indigo-500",
                            status: data.religious.status
                        },
                        {
                            title: "الصحة والنشاط",
                            value: data.health.value,
                            subtitle: "آخر قراءة للوزن",
                            icon: Activity,
                            color: "from-orange-500 to-red-500",
                            trend: data.health.trend,
                            status: data.health.status
                        },
                        {
                            title: "إنجاز المهام",
                            value: data.tasks.value,
                            subtitle: "مهام اليوم المنجزة",
                            icon: Clock,
                            color: "from-purple-500 to-pink-500",
                            status: data.tasks.status
                        }
                    ];
                    setInsights(mappedInsights);
                }
            } catch (error) {
                console.error("Failed to fetch insights:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchInsights();
    }, []);

    if (loading) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4" dir="rtl">
                {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="bg-card/50 border border-border h-32 rounded-3xl animate-shimmer" />
                ))}
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4" dir="rtl">
            {insights.map((insight, idx) => (
                <InsightCard key={idx} {...insight} />
            ))}
        </div>
    );
}
