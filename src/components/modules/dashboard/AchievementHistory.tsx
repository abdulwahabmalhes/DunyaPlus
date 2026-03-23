"use client";

import { useTasks, useHabits, usePrayer, useDailyLogs } from "@/hooks";
import { format, subDays } from "date-fns";
import { arSA } from "date-fns/locale";
import { CheckCircle2, Flame, Moon } from "lucide-react";

export function AchievementHistory() {
    const today = new Date();
    const days = [0, 1, 2].map(daysAgo => {
        const date = subDays(today, daysAgo);
        return {
            dateObj: date,
            dateStr: format(date, 'yyyy-MM-dd'),
            label: daysAgo === 0 ? "اليوم" : daysAgo === 1 ? "أمس" : format(date, "EEEE", { locale: arSA })
        };
    }).reverse(); // [2 days ago, Yesterday, Today]

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {days.map(day => (
                <DayCard key={day.dateStr} date={day.dateStr} label={day.label} isToday={day.label === "اليوم"} />
            ))}
        </div>
    );
}

function DayCard({ date, label, isToday }: { date: string, label: string, isToday: boolean }) {
    const { tasks } = useTasks(date);
    const { habits } = useHabits();
    const { logs: prayerLogs } = usePrayer();
    const { logs: dailyLogs } = useDailyLogs();

    const dayTasks = tasks.filter(t => t.date === date);
    const completedTasks = dayTasks.filter(t => t.completed).length;

    // Habits for this day
    const dayHabitLogs = habits.flatMap(h =>
        // @ts-ignore - for demo purposes, backend structure might differ
        (h.logs || []).filter((l: any) => l.date === date && l.completed)
    );

    const prayerLog = prayerLogs.find(l => l.date === date);
    const completedPrayersCount = prayerLog ? [prayerLog.fajr, prayerLog.dhuhr, prayerLog.asr, prayerLog.maghrib, prayerLog.isha].filter(Boolean).length : 0;

    return (
        <div className={`p-5 rounded-2xl border ${isToday ? "bg-primary/5 border-primary/30 ring-1 ring-primary/20" : "bg-card border-border"}`}>
            <h4 className={`font-bold text-lg mb-4 text-center ${isToday ? "text-primary" : "text-muted-foreground"}`}>
                {label}
            </h4>

            <div className="space-y-4">
                {/* Tasks */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <CheckCircle2 size={16} /> المهام
                    </div>
                    <span className="font-mono font-bold">
                        {completedTasks} <span className="text-xs text-muted-foreground">/ {dayTasks.length}</span>
                    </span>
                </div>
                {/* Progress Bar for Tasks */}
                <div className="h-1.5 w-full bg-secondary rounded-full overflow-hidden">
                    <div
                        className="h-full bg-green-500 rounded-full"
                        style={{ width: `${dayTasks.length ? (completedTasks / dayTasks.length) * 100 : 0}%` }}
                    />
                </div>

                {/* Habits */}
                <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Flame size={16} /> العادات
                    </div>
                    <span className="font-mono font-bold text-orange-500">
                        {dayHabitLogs.length}
                    </span>
                </div>

                {/* Prayers */}
                <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Moon size={16} /> الصلوات
                    </div>
                    <span className="font-mono font-bold text-blue-500">
                        {completedPrayersCount} <span className="text-xs text-muted-foreground">/ 5</span>
                    </span>
                </div>
            </div>
        </div>
    );
}
