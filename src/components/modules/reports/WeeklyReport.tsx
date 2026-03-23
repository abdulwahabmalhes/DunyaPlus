"use client";

import { motion } from "framer-motion";
import {
    Trophy,
    TrendingUp,
    ArrowUpRight,
    Calendar,
    CheckCircle2,
    Circle,
    Clock,
    Target,
    CalendarCheck,
    BookOpen,
    Heart,
    DollarSign,
    Briefcase,
    Activity,
    Moon,
    ChevronLeft
} from "lucide-react";
import { useSettings } from "@/context/SettingsContext";
import { format, startOfWeek, endOfWeek, subWeeks, isSameDay } from "date-fns";
import { ar } from "date-fns/locale";
import { cn } from "@/lib/utils";

interface MetricRowProps {
    label: string;
    value: string;
    change: string;
    isPositive: boolean;
    icon: any;
    color: string;
}

function MetricRow({ label, value, change, isPositive, icon: Icon, color }: MetricRowProps) {
    return (
        <div className="flex items-center justify-between p-4 bg-secondary/30 rounded-2xl border border-border/50">
            <div className="flex items-center gap-3">
                <div className={cn("p-2 rounded-xl bg-background border border-border", color)}>
                    <Icon size={18} />
                </div>
                <div>
                    <p className="text-xs text-muted-foreground">{label}</p>
                    <p className="font-bold">{value}</p>
                </div>
            </div>
            <div className={cn(
                "flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full",
                isPositive ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"
            )}>
                {isPositive ? <TrendingUp size={12} /> : <ArrowUpRight size={12} className="rotate-90" />}
                {change}
            </div>
        </div>
    );
}

export function WeeklyReport() {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-card border-2 border-primary/20 p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden"
            dir="rtl"
        >
            {/* Background Decor */}
            <div className="absolute -top-24 -right-24 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 flex flex-col md:flex-row gap-8">
                <div className="flex-1 space-y-6">
                    <div className="space-y-2">
                        <div className="flex items-center gap-2 text-primary font-bold text-sm">
                            <Trophy size={16} />
                            <span>إنجاز الأسبوع</span>
                        </div>
                        <h2 className="text-3xl font-black tracking-tight">تقريرك للأسبوع الماضي</h2>
                        <p className="text-muted-foreground">أداء استثنائي يا بطل! لقد حققت 85% من أهدافك.</p>
                    </div>

                    <div className="grid grid-cols-1 gap-3">
                        <MetricRow
                            label="الراتب والمدخرات"
                            value="2,400 د.إ"
                            change="15%+"
                            isPositive={true}
                            icon={DollarSign}
                            color="text-green-500"
                        />
                        <MetricRow
                            label="النشاط البدني"
                            value="5/7 أيام"
                            change="2+"
                            isPositive={true}
                            icon={Activity}
                            color="text-red-500"
                        />
                        <MetricRow
                            label="الالتزام الديني"
                            value="100% صلوات"
                            change="0"
                            isPositive={true}
                            icon={Moon}
                            color="text-indigo-500"
                        />
                    </div>

                    <div className="p-4 bg-primary text-primary-foreground rounded-2xl flex items-center justify-between group cursor-pointer hover:scale-[1.02] transition-transform">
                        <div className="flex items-center gap-3">
                            <Sparkles size={20} />
                            <span className="font-bold">عرض التحليل الكامل بنسخة PDF</span>
                        </div>
                        <ChevronLeft className="group-hover:-translate-x-1 transition-transform" />
                    </div>
                </div>

                <div className="w-full md:w-72 bg-secondary/20 rounded-[2rem] p-6 flex flex-col items-center justify-center text-center border border-border/50">
                    <div className="w-32 h-32 rounded-full border-8 border-primary/20 flex items-center justify-center relative mb-4">
                        <div className="absolute inset-0 border-8 border-primary rounded-full border-t-transparent -rotate-45" />
                        <span className="text-3xl font-black">85%</span>
                    </div>
                    <h3 className="font-bold mb-1">التقييم العام</h3>
                    <p className="text-xs text-muted-foreground">أنت الآن في المستوى 12</p>

                    <div className="mt-6 space-y-2 w-full">
                        <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider">
                            <span>Next Level (13)</span>
                            <span>450/500 XP</span>
                        </div>
                        <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                            <div className="h-full bg-primary w-[90%]" />
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}

function Sparkles({ size }: { size: number }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
            <path d="M5 3v4" /><path d="M19 17v4" /><path d="M3 5h4" /><path d="M17 19h4" />
        </svg>
    );
}
