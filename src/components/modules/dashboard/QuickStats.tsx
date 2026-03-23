"use client";

import { TrendingUp, Scale, Video, CalendarCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { useFinance } from "@/hooks/useFinance";
import { useHealth } from "@/hooks/useHealth";
import { useTasks } from "@/hooks/useTasks";
import { useEducation } from "@/hooks/useEducation";
import { format } from "date-fns";

import { useSettings } from "@/context/SettingsContext"; // Added

export function QuickStats() {
    const { settings, currency } = useSettings(); // Added
    const today = format(new Date(), 'yyyy-MM-dd');
    const { stats: financeStats, loading } = useFinance();
    const { weights } = useHealth();
    const { tasks } = useTasks(today);
    const { records: educationRecords } = useEducation();

    const balance = financeStats?.balance || 0;
    const latestWeight = weights.length > 0 ? weights[0].weight : 0;
    const pendingTasks = tasks.filter(t => !t.completed).length;
    const studyHours = educationRecords.reduce((acc, r) => acc + (r.completedHours || 0), 0);

    if (loading) return <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 animate-pulse">
        {[1, 2, 3, 4].map(i => <div key={i} className="h-24 bg-muted rounded-xl" />)}
    </div>;

    return (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4" dir="rtl">
            <div className="bg-card border border-border p-4 rounded-xl flex flex-col items-center justify-center text-center">
                <span className="text-muted-foreground text-xs uppercase font-bold tracking-wider mb-1">الرصيد</span>
                <span className="text-2xl font-black font-mono">
                    {balance.toLocaleString()} <span className="text-sm text-muted-foreground">{currency}</span>
                </span>
            </div>

            <div className="bg-card border border-border p-4 rounded-xl flex flex-col items-center justify-center text-center">
                <span className="text-muted-foreground text-xs uppercase font-bold tracking-wider mb-1">المهام المتبقية</span>
                <span className="text-2xl font-black">
                    {pendingTasks}
                </span>
            </div>

            <div className="bg-card border border-border p-4 rounded-xl flex flex-col items-center justify-center text-center">
                <span className="text-muted-foreground text-xs uppercase font-bold tracking-wider mb-1">الوزن الحالي</span>
                <span className="text-2xl font-black">
                    {latestWeight || '--'} <span className="text-sm font-medium text-muted-foreground">كغ</span>
                </span>
            </div>

            <div className="bg-card border border-border p-4 rounded-xl flex flex-col items-center justify-center text-center">
                <span className="text-muted-foreground text-xs uppercase font-bold tracking-wider mb-1">التركيز</span>
                <span className="text-2xl font-black">
                    {studyHours} <span className="text-sm font-medium text-muted-foreground">ساعة</span>
                </span>
            </div>
        </div>
    );
}
